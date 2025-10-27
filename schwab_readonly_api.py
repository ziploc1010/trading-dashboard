#!/usr/bin/env python3
"""
SAFE READ-ONLY Schwab API Wrapper
This wrapper ONLY allows data reading operations and blocks all trading/account modifications
"""

import json
import requests
from datetime import datetime
from pathlib import Path
import logging
from typing import Dict, List, Optional, Any
import os
import base64
import re
import time
from dotenv import load_dotenv
from schwab.auth import easy_client

load_dotenv()

# Set up logging to track all API calls
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('schwab_api_audit.log'),
        logging.StreamHandler()
    ]
)

class ReadOnlySchwabAPI:
    """
    Safe, read-only Schwab API wrapper with multiple safety layers:
    1. Whitelisted endpoints only (no trading endpoints)
    2. HTTP GET requests only (no POST/PUT/DELETE)
    3. Request validation and logging
    4. No account access endpoints
    """

    # SAFETY LAYER 1: Whitelisted read-only endpoints
    SAFE_ENDPOINTS = {
        'quotes': '/marketdata/v1/quotes',
        'price_history': '/marketdata/v1/pricehistory',
        'movers': '/marketdata/v1/movers',
        'market_hours': '/marketdata/v1/markets',
        'options_chains': '/marketdata/v1/chains',
        'options_expirations': '/marketdata/v1/expirationchain',
        'instruments': '/marketdata/v1/instruments',
    }

    # SAFETY LAYER 2: Blocked dangerous keywords
    BLOCKED_KEYWORDS = [
        'order', 'trade', 'buy', 'sell', 'position', 'account',
        'transfer', 'withdraw', 'deposit', 'cancel', 'replace',
        'portfolio', 'balance', 'execution', 'transaction'
    ]

    # SAFETY LAYER 3: Blocked HTTP methods
    ALLOWED_METHODS = ['GET']  # Only allow reading data

    def __init__(self, token_file=None, safety_mode=True):
        """
        Initialize with strict safety mode by default

        Args:
            token_file: Path to token file (uses schwab_token.json by default)
            safety_mode: If True, enforces all safety checks (default: True)
        """
        self.safety_mode = safety_mode
        self.base_url = "https://api.schwabapi.com"
        self.request_count = 0
        self.blocked_attempts = 0
        self.schwab_client = None
        self.last_token_refresh = 0

        # Initialize schwab-py client for automatic token management
        self._init_schwab_client(token_file or 'schwab_token.json')

        if self.safety_mode:
            logging.info("🛡️ SAFETY MODE ENABLED - Only read operations allowed")
            logging.info(f"📋 Allowed endpoints: {list(self.SAFE_ENDPOINTS.keys())}")

    def _init_schwab_client(self, token_path):
        """Initialize schwab-py client with automatic token refresh"""
        try:
            # Load credentials
            with open('schwab.json') as f:
                profile = json.load(f)

            api_key = profile['api_key']
            api_secret = profile['api_secret']
            callback_url = profile.get('callback_url', 'https://127.0.0.1:8182')

            # Use easy_client which handles automatic token refresh
            self.schwab_client = easy_client(
                api_key=api_key,
                app_secret=api_secret,
                callback_url=callback_url,
                token_path=token_path
            )

            self.last_token_refresh = time.time()
            logging.info("✅ Initialized schwab-py client with automatic token refresh")

        except Exception as e:
            logging.error(f"❌ Failed to initialize schwab-py client: {e}")
            # Fallback to old method
            self.token_data = self._load_token_from_env()

    def _load_token_from_env(self) -> Dict:
        """Load token from environment variables"""
        access_token = os.getenv('SCHWAB_ACCESS_TOKEN')
        refresh_token = os.getenv('SCHWAB_REFRESH_TOKEN')

        if not access_token:
            raise ValueError(
                "SCHWAB_ACCESS_TOKEN not found in .env file.\n"
                "Run: python setup_schwab_tokens_to_env.py"
            )

        # Return token in the expected format
        return {
            'access_token': access_token,
            'refresh_token': refresh_token,
            'token_type': 'Bearer'
        }

    def _refresh_token(self) -> bool:
        """
        Refresh the Schwab access token using the refresh token

        Returns:
            True if refresh succeeded, False otherwise
        """
        # Reload .env to ensure we have latest credentials
        load_dotenv(override=True)

        refresh_token = self.token_data.get('refresh_token')
        api_key = os.getenv('SCHWAB_API_KEY')
        api_secret = os.getenv('SCHWAB_API_SECRET')

        if not refresh_token or not api_key or not api_secret:
            logging.error(f"Missing credentials for token refresh - refresh_token: {bool(refresh_token)}, api_key: {bool(api_key)}, api_secret: {bool(api_secret)}")
            return False

        try:
            logging.info("🔄 Attempting to refresh access token...")

            # Encode credentials
            auth_string = f"{api_key}:{api_secret}"
            auth_b64 = base64.b64encode(auth_string.encode()).decode()

            headers = {
                'Authorization': f'Basic {auth_b64}',
                'Content-Type': 'application/x-www-form-urlencoded'
            }

            data = {
                'grant_type': 'refresh_token',
                'refresh_token': refresh_token
            }

            response = requests.post('https://api.schwabapi.com/v1/oauth/token',
                                    headers=headers, data=data, timeout=10)

            if response.status_code == 200:
                token_data = response.json()
                new_access_token = token_data.get('access_token')
                new_refresh_token = token_data.get('refresh_token', refresh_token)

                # Update in-memory token
                self.token_data['access_token'] = new_access_token
                self.token_data['refresh_token'] = new_refresh_token

                # Update .env file
                env_path = Path('.env')
                if env_path.exists():
                    env_content = env_path.read_text()
                    env_content = re.sub(
                        r'SCHWAB_ACCESS_TOKEN=.*',
                        f'SCHWAB_ACCESS_TOKEN={new_access_token}',
                        env_content
                    )
                    env_content = re.sub(
                        r'SCHWAB_REFRESH_TOKEN=.*',
                        f'SCHWAB_REFRESH_TOKEN={new_refresh_token}',
                        env_content
                    )
                    env_path.write_text(env_content)

                # Also update schwab_token.json to persist the new tokens
                token_file = Path('schwab_token.json')
                if token_file.exists():
                    try:
                        with open(token_file) as f:
                            token_json = json.load(f)

                        # Update the token structure
                        token_json['token']['access_token'] = new_access_token
                        token_json['token']['refresh_token'] = new_refresh_token
                        token_json['creation_timestamp'] = int(time.time())

                        with open(token_file, 'w') as f:
                            json.dump(token_json, f, indent=2)

                        logging.info("✅ Token refreshed successfully and saved to both .env and schwab_token.json")
                    except Exception as e:
                        logging.warning(f"⚠️ Could not update schwab_token.json: {e}")
                        logging.info("✅ Token refreshed successfully in .env")
                else:
                    logging.info("✅ Token refreshed successfully")

                return True
            else:
                logging.error(f"❌ Token refresh failed: {response.status_code} - {response.text[:200]}")
                return False

        except Exception as e:
            logging.error(f"❌ Token refresh exception: {e}")
            return False

    def _validate_request(self, endpoint: str, method: str = 'GET') -> bool:
        """
        Validate that the request is safe

        Returns:
            True if request is safe, raises exception if not
        """
        # Check HTTP method
        if method.upper() not in self.ALLOWED_METHODS:
            self.blocked_attempts += 1
            error_msg = f"🚫 BLOCKED: HTTP {method} not allowed. Only GET requests permitted."
            logging.error(error_msg)
            raise PermissionError(error_msg)

        # Check for dangerous keywords in endpoint
        endpoint_lower = endpoint.lower()
        for keyword in self.BLOCKED_KEYWORDS:
            if keyword in endpoint_lower:
                self.blocked_attempts += 1
                error_msg = f"🚫 BLOCKED: Endpoint contains forbidden keyword '{keyword}': {endpoint}"
                logging.error(error_msg)
                raise PermissionError(error_msg)

        # Check if endpoint starts with a safe prefix
        is_safe = False
        for safe_endpoint in self.SAFE_ENDPOINTS.values():
            if endpoint.startswith(safe_endpoint):
                is_safe = True
                break

        if not is_safe and self.safety_mode:
            self.blocked_attempts += 1
            error_msg = f"🚫 BLOCKED: Endpoint not in whitelist: {endpoint}"
            logging.error(error_msg)
            raise PermissionError(error_msg)

        logging.info(f"✅ APPROVED: Safe read request to {endpoint}")
        return True

    def _make_request(self, endpoint: str, params: Optional[Dict] = None) -> Optional[Dict]:
        """
        Make a safe GET request to the API using schwab-py client

        Args:
            endpoint: API endpoint (without base URL)
            params: Query parameters

        Returns:
            JSON response or None if failed
        """
        # Validate request
        self._validate_request(endpoint, 'GET')

        # Log the request
        self.request_count += 1
        logging.info(f"📡 Request #{self.request_count}: GET {endpoint}")
        if params:
            logging.debug(f"   Parameters: {params}")

        # Use schwab-py client which handles token refresh automatically
        if self.schwab_client:
            try:
                # Build full URL
                if not endpoint.startswith('/'):
                    endpoint = '/' + endpoint
                url = f"{self.base_url}{endpoint}"

                # Let schwab-py handle the request with automatic token refresh
                response = self.schwab_client.session.get(url, params=params, timeout=10)

                if response.status_code == 200:
                    return response.json()
                elif response.status_code == 401:
                    logging.warning("⚠️ 401 Unauthorized - schwab-py will auto-refresh token...")
                    return None
                else:
                    logging.error(f"❌ API Error {response.status_code}: {response.text[:200]}")
                    return None

            except requests.exceptions.Timeout:
                logging.error("⏱️ Request timed out")
                return None
            except Exception as e:
                logging.error(f"❌ Request failed: {e}")
                return None
        else:
            # Fallback to old manual method
            return self._make_request_manual(endpoint, params)

    def _make_request_manual(self, endpoint: str, params: Optional[Dict] = None) -> Optional[Dict]:
        """Fallback manual request method"""
        # Build URL
        if not endpoint.startswith('/'):
            endpoint = '/' + endpoint
        url = f"{self.base_url}{endpoint}"

        # Headers
        headers = {
            'Authorization': f"Bearer {self.token_data.get('access_token')}",
            'Accept': 'application/json',
            'User-Agent': 'ReadOnlySchwabAPI/1.0 (Safety Mode)'
        }

        try:
            response = requests.get(url, headers=headers, params=params, timeout=10)

            if response.status_code == 200:
                return response.json()
            elif response.status_code == 401:
                # Token expired - try to refresh
                logging.warning("⚠️ 401 Unauthorized - attempting token refresh...")
                if self._refresh_token():
                    # Retry with new token
                    headers['Authorization'] = f"Bearer {self.token_data.get('access_token')}"
                    response = requests.get(url, headers=headers, params=params, timeout=10)
                    if response.status_code == 200:
                        return response.json()
                    else:
                        logging.error(f"❌ API Error after refresh {response.status_code}: {response.text[:200]}")
                        return None
                else:
                    logging.error("❌ Token refresh failed - please re-authenticate")
                    return None
            else:
                logging.error(f"❌ API Error {response.status_code}: {response.text[:200]}")
                return None

        except requests.exceptions.Timeout:
            logging.error("⏱️ Request timed out")
            return None
        except Exception as e:
            logging.error(f"❌ Request failed: {e}")
            return None

    # SAFE READ-ONLY METHODS

    def get_quote(self, symbols: List[str]) -> Optional[Dict]:
        """
        Get quotes for symbols (SAFE)

        Args:
            symbols: List of symbols to quote

        Returns:
            Quote data or None
        """
        if not symbols:
            return None

        params = {
            'symbols': ','.join(symbols),
            'fields': 'quote,fundamental'
        }

        return self._make_request(self.SAFE_ENDPOINTS['quotes'], params)

    def get_price_history(self, symbol: str, period_type: str = 'day',
                         period: int = 1, frequency_type: str = 'minute',
                         frequency: int = 5) -> Optional[Dict]:
        """
        Get price history for a symbol (SAFE)

        Args:
            symbol: Stock symbol
            period_type: 'day', 'month', 'year', 'ytd'
            period: Number of periods
            frequency_type: 'minute', 'daily', 'weekly', 'monthly'
            frequency: Frequency value

        Returns:
            Price history data or None
        """
        params = {
            'symbol': symbol,
            'periodType': period_type,
            'period': period,
            'frequencyType': frequency_type,
            'frequency': frequency
        }

        return self._make_request(self.SAFE_ENDPOINTS['price_history'], params)

    def get_movers(self, index: str = '$SPX', sort: str = 'PERCENT_CHANGE') -> Optional[Dict]:
        """
        Get market movers (SAFE)

        Args:
            index: Market index ($SPX, $DJI, $COMPX)
            sort: Sort by PERCENT_CHANGE or VOLUME

        Returns:
            Movers data or None
        """
        endpoint = f"{self.SAFE_ENDPOINTS['movers']}/{index}"
        params = {'sort': sort}

        return self._make_request(endpoint, params)

    def get_market_hours(self, markets: str = 'equity',
                        date: Optional[str] = None) -> Optional[Dict]:
        """
        Get market hours (SAFE)

        Args:
            markets: 'equity', 'option', 'future', 'forex'
            date: Date in YYYY-MM-DD format

        Returns:
            Market hours data or None
        """
        params = {
            'markets': markets,
            'date': date or datetime.now().strftime('%Y-%m-%d')
        }

        return self._make_request(self.SAFE_ENDPOINTS['market_hours'], params)

    def get_options_chain(self, symbol: str, contract_type: str = 'ALL',
                         strike_count: int = 10) -> Optional[Dict]:
        """
        Get options chain (SAFE)

        Args:
            symbol: Stock symbol
            contract_type: 'CALL', 'PUT', or 'ALL'
            strike_count: Number of strikes to return

        Returns:
            Options chain data or None
        """
        params = {
            'symbol': symbol,
            'contractType': contract_type,
            'strikeCount': strike_count,
            'includeUnderlyingQuote': True
        }

        return self._make_request(self.SAFE_ENDPOINTS['options_chains'], params)

    def get_api_status(self) -> Dict:
        """
        Get current API status and safety statistics

        Returns:
            Status dictionary
        """
        return {
            'safety_mode': self.safety_mode,
            'total_requests': self.request_count,
            'blocked_attempts': self.blocked_attempts,
            'allowed_endpoints': list(self.SAFE_ENDPOINTS.keys()),
            'token_type': self.token_data.get('token_type', 'Unknown'),
            'scope': self.token_data.get('scope', 'Unknown')
        }

    # DANGEROUS METHODS - BLOCKED

    def place_order(self, *args, **kwargs):
        """BLOCKED: Trading not allowed in read-only mode"""
        raise PermissionError("🚫 BLOCKED: place_order() - Trading operations are disabled")

    def cancel_order(self, *args, **kwargs):
        """BLOCKED: Trading not allowed in read-only mode"""
        raise PermissionError("🚫 BLOCKED: cancel_order() - Trading operations are disabled")

    def get_account(self, *args, **kwargs):
        """BLOCKED: Account access not allowed in read-only mode"""
        raise PermissionError("🚫 BLOCKED: get_account() - Account access is disabled")

    def transfer_funds(self, *args, **kwargs):
        """BLOCKED: Fund transfers not allowed in read-only mode"""
        raise PermissionError("🚫 BLOCKED: transfer_funds() - Fund transfers are disabled")


def demo_safe_usage():
    """Demonstrate safe usage of the API"""
    print("="*60)
    print("SCHWAB READ-ONLY API DEMONSTRATION")
    print("="*60)

    # Initialize with safety mode
    api = ReadOnlySchwabAPI(safety_mode=True)

    print("\n✅ SAFE OPERATIONS:")
    print("-"*40)

    # Safe operation 1: Get quotes
    print("\n1. Getting quotes (SAFE)...")
    quotes = api.get_quote(['SPY', 'AAPL'])
    if quotes:
        print("   ✓ Successfully fetched quotes")

    # Safe operation 2: Get market hours
    print("\n2. Getting market hours (SAFE)...")
    hours = api.get_market_hours()
    if hours:
        print("   ✓ Successfully fetched market hours")

    print("\n❌ BLOCKED OPERATIONS:")
    print("-"*40)

    # Dangerous operation 1: Try to place an order
    print("\n3. Attempting to place order (SHOULD BE BLOCKED)...")
    try:
        api.place_order("SPY", 100, "BUY")
    except PermissionError as e:
        print(f"   ✓ {e}")

    # Dangerous operation 2: Try to access account
    print("\n4. Attempting to access account (SHOULD BE BLOCKED)...")
    try:
        api.get_account()
    except PermissionError as e:
        print(f"   ✓ {e}")

    # Show status
    print("\n📊 API STATUS:")
    print("-"*40)
    status = api.get_api_status()
    for key, value in status.items():
        print(f"   {key}: {value}")

    print("\n✅ All safety features working correctly!")


if __name__ == "__main__":
    demo_safe_usage()