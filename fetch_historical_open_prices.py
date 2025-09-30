#!/usr/bin/env python3
"""
Fetch historical open prices for multiple symbols from Schwab API for a specific date
"""

import os
import sys
import json
import requests
import time
from datetime import datetime, timedelta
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

def fetch_historical_open_prices(symbols, date_str):
    """Fetch historical open prices for multiple symbols from Schwab API for a specific date"""

    # Get access token and refresh if needed
    access_token = refresh_token_if_needed()

    if not access_token:
        print(json.dumps({'error': 'SCHWAB_ACCESS_TOKEN not found in .env. Run: python refresh_schwab_token.py'}))
        return

    # Parse the date
    try:
        target_date = datetime.strptime(date_str, '%Y-%m-%d')
    except ValueError:
        print(json.dumps({'error': 'Invalid date format. Use YYYY-MM-DD'}))
        return

    # Calculate time range for the specific date (market hours)
    start_date = target_date.replace(hour=9, minute=30, second=0, microsecond=0)
    end_date = target_date.replace(hour=16, minute=0, second=0, microsecond=0)

    # Convert to milliseconds since epoch
    start_ms = int(start_date.timestamp() * 1000)
    end_ms = int(end_date.timestamp() * 1000)

    # Schwab API endpoint
    url = "https://api.schwabapi.com/marketdata/v1/pricehistory"

    headers = {
        'Authorization': f'Bearer {access_token}',
        'Accept': 'application/json'
    }

    results = {}

    # Process symbols individually to get daily data for that specific date
    for symbol in symbols:
        try:
            params = {
                'symbol': symbol.upper(),
                'periodType': 'month',
                'period': 1,
                'frequencyType': 'daily',
                'frequency': 1,
                'startDate': start_ms,
                'endDate': end_ms,
                'needExtendedHoursData': False
            }

            response = requests.get(url, headers=headers, params=params)

            if response.status_code == 200:
                data = response.json()

                if 'candles' in data and data['candles']:
                    # Get the first (and should be only) candle for that date
                    candle = data['candles'][0]
                    results[symbol] = {
                        'symbol': symbol,
                        'open_price': candle.get('open'),
                        'close_price': candle.get('close'),
                        'high_price': candle.get('high'),
                        'low_price': candle.get('low'),
                        'volume': candle.get('volume'),
                        'date': date_str
                    }
                else:
                    # No data for this date (possibly weekend, holiday, or delisted stock)
                    results[symbol] = {
                        'symbol': symbol,
                        'open_price': None,
                        'error': f'No data available for {date_str}'
                    }
            else:
                results[symbol] = {
                    'symbol': symbol,
                    'open_price': None,
                    'error': f'API error: {response.status_code}'
                }
        except Exception as e:
            results[symbol] = {
                'symbol': symbol,
                'open_price': None,
                'error': str(e)
            }

        # Add delay to respect rate limits (120 requests per minute = 2 per second max)
        # Use 0.5 seconds delay for faster processing while staying under limit
        if symbol != symbols[-1]:
            time.sleep(0.5)

    print(json.dumps(results))

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(json.dumps({'error': 'Usage: python fetch_historical_open_prices.py <json_array_of_symbols> <date>'}))
        sys.exit(1)

    try:
        symbols = json.loads(sys.argv[1])
        date_str = sys.argv[2]

        if not isinstance(symbols, list):
            print(json.dumps({'error': 'Symbols must be a JSON array'}))
            sys.exit(1)

        fetch_historical_open_prices(symbols, date_str)
    except json.JSONDecodeError:
        print(json.dumps({'error': 'Invalid JSON input'}))
        sys.exit(1)