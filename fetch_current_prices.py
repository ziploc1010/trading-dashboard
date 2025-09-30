#!/usr/bin/env python3
"""
Fetch current live prices for multiple symbols from Schwab API
"""

import os
import sys
import json
import requests
import time
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

def refresh_token_if_needed():
    """Check if token is expired and refresh if needed"""
    import subprocess

    # Get access token from .env
    access_token = os.getenv('SCHWAB_ACCESS_TOKEN')

    if not access_token:
        print(json.dumps({'error': 'SCHWAB_ACCESS_TOKEN not found in .env. Run: python refresh_schwab_token.py'}), file=sys.stderr)
        return None

    # Test if token works by making a simple API call
    test_url = "https://api.schwabapi.com/marketdata/v1/quotes?symbols=SPY"
    headers = {
        'Authorization': f'Bearer {access_token}',
        'Accept': 'application/json'
    }

    try:
        response = requests.get(test_url, headers=headers, timeout=5)
        if response.status_code == 401:
            # Token expired, refresh it
            print("Token expired, refreshing...", file=sys.stderr)
            result = subprocess.run(['python3', 'refresh_schwab_token.py'],
                                  capture_output=True, text=True, cwd=os.path.dirname(__file__))
            if result.returncode == 0:
                # Reload .env to get new token
                load_dotenv(override=True)
                access_token = os.getenv('SCHWAB_ACCESS_TOKEN')
                print("Token refreshed successfully", file=sys.stderr)
                return access_token
            else:
                print(f"Failed to refresh token: {result.stderr}", file=sys.stderr)
                return None
        else:
            # Token is valid
            return access_token
    except Exception as e:
        print(f"Error checking token: {e}", file=sys.stderr)
        return access_token  # Return token anyway, let the main function handle errors

def fetch_current_prices(symbols):
    """Fetch current live prices for multiple symbols from Schwab API"""

    # Get access token and refresh if needed
    access_token = refresh_token_if_needed()

    if not access_token:
        print(json.dumps({'error': 'SCHWAB_ACCESS_TOKEN not found in .env. Run: python refresh_schwab_token.py'}))
        return

    # Schwab API endpoint for quotes
    url = "https://api.schwabapi.com/marketdata/v1/quotes"

    headers = {
        'Authorization': f'Bearer {access_token}',
        'Accept': 'application/json'
    }

    results = {}

    # Process symbols individually or in small batches
    # Schwab allows comma-separated symbols in the query parameter
    batch_size = 50  # Process 50 symbols at a time
    for i in range(0, len(symbols), batch_size):
        batch = symbols[i:i+batch_size]
        try:
            params = {
                'symbols': ','.join(batch).upper()
            }

            response = requests.get(url, headers=headers, params=params)

            if response.status_code == 200:
                data = response.json()

                for symbol in batch:
                    symbol_upper = symbol.upper()
                    if symbol_upper in data:
                        quote = data[symbol_upper].get('quote', {})
                        results[symbol] = {
                            'symbol': symbol,
                            'last_price': quote.get('lastPrice'),
                            'bid': quote.get('bidPrice'),
                            'ask': quote.get('askPrice'),
                            'volume': quote.get('totalVolume'),
                            'high': quote.get('highPrice'),
                            'low': quote.get('lowPrice'),
                            'open': quote.get('openPrice'),
                            'close': quote.get('closePrice'),
                            'change': quote.get('netChange'),
                            'change_pct': quote.get('netPercentChangeInDouble'),
                            'timestamp': datetime.now().isoformat()
                        }
                    else:
                        results[symbol] = {
                            'symbol': symbol,
                            'last_price': None,
                            'error': f'No data available'
                        }
            else:
                for symbol in batch:
                    results[symbol] = {
                        'symbol': symbol,
                        'last_price': None,
                        'error': f'API error: {response.status_code}'
                    }
        except Exception as e:
            for symbol in batch:
                results[symbol] = {
                    'symbol': symbol,
                    'last_price': None,
                    'error': str(e)
                }

        # Add small delay between batches to respect rate limits
        if i + batch_size < len(symbols):
            time.sleep(0.1)

    print(json.dumps(results))

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(json.dumps({'error': 'Usage: python fetch_current_prices.py <json_array_of_symbols>'}))
        sys.exit(1)

    try:
        symbols = json.loads(sys.argv[1])

        if not isinstance(symbols, list):
            print(json.dumps({'error': 'Symbols must be a JSON array'}))
            sys.exit(1)

        fetch_current_prices(symbols)
    except json.JSONDecodeError:
        print(json.dumps({'error': 'Invalid JSON input'}))
        sys.exit(1)