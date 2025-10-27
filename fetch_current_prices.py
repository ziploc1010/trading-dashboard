#!/usr/bin/env python3
"""
Fetch current live prices for multiple symbols from Schwab API
Uses .env file for credentials and automatically refreshes tokens when needed
"""

import os
import sys
import json
from datetime import datetime
from dotenv import load_dotenv
from schwab.auth import easy_client

# Load environment variables
load_dotenv()

# Get credentials from .env
API_KEY = os.getenv('SCHWAB_API_KEY')
API_SECRET = os.getenv('SCHWAB_API_SECRET')

if not API_KEY or not API_SECRET:
    print(json.dumps({'error': 'SCHWAB_API_KEY and SCHWAB_API_SECRET must be set in .env'}), file=sys.stderr)
    sys.exit(1)

CALLBACK_URL = 'https://127.0.0.1:8182'
# Use schwab_token.json in the same directory as this script
script_dir = os.path.dirname(os.path.abspath(__file__))
TOKEN_PATH = os.path.join(script_dir, 'schwab_token.json')

# Global client instance (will auto-refresh token)
_client = None

def get_client():
    """Get or create Schwab client with automatic token refresh"""
    global _client
    if _client is None:
        _client = easy_client(
            api_key=API_KEY,
            app_secret=API_SECRET,
            callback_url=CALLBACK_URL,
            token_path=TOKEN_PATH
        )
    return _client

def fetch_current_prices(symbols):
    """Fetch current live prices for multiple symbols from Schwab API"""

    # Get client with automatic token refresh
    try:
        client = get_client()
    except Exception as e:
        print(json.dumps({'error': f'Failed to create Schwab client: {str(e)}'}))
        return

    results = {}

    # Process symbols in batches of 50 to respect API limits
    batch_size = 50
    for i in range(0, len(symbols), batch_size):
        batch = symbols[i:i + batch_size]

        try:
            # Use Schwab client's get_quotes method (which handles auth automatically)
            response = client.get_quotes(batch)

            if response.status_code == 200:
                data = response.json()

                for symbol in batch:
                    # Schwab returns keys like 'SPY' or 'AAPL'
                    quote_data = data.get(symbol, {}).get('quote', {})

                    if quote_data:
                        results[symbol] = {
                            'symbol': symbol,
                            'last_price': quote_data.get('lastPrice'),
                            'bid': quote_data.get('bidPrice'),
                            'ask': quote_data.get('askPrice'),
                            'volume': quote_data.get('totalVolume'),
                            'high': quote_data.get('highPrice'),
                            'low': quote_data.get('lowPrice'),
                            'open': quote_data.get('openPrice'),
                            'close': quote_data.get('closePrice'),
                            'change': quote_data.get('netChange'),
                            'change_pct': quote_data.get('netPercentChangeInDouble'),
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
            import time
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
