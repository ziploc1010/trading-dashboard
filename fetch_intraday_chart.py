#!/usr/bin/env python3
"""
Fetch intraday price data from Schwab API for charting
"""

import os
import sys
import json
import requests
from datetime import datetime, timedelta
from pathlib import Path
from schwab_token_manager import SchwabTokenManager

def fetch_intraday_data(symbol):
    """Fetch intraday 1-minute price data from Schwab API"""

    # Initialize token manager (suppress output)
    import sys
    import io
    old_stdout = sys.stdout
    sys.stdout = io.StringIO()

    tm = SchwabTokenManager()
    token_data = tm.get_token()

    # Restore stdout
    sys.stdout = old_stdout

    # If no token or no access_token, try to get client credentials token
    if not token_data or 'access_token' not in token_data:
        sys.stdout = io.StringIO()
        token_data = tm.get_client_credentials_token()
        sys.stdout = old_stdout
        if not token_data or 'access_token' not in token_data:
            print(json.dumps({'error': 'Failed to get Schwab API token'}))
            return

    # Schwab API endpoint for intraday data
    url = f"https://api.schwabapi.com/marketdata/v1/pricehistory"

    # Calculate time range (today's trading hours)
    now = datetime.now()
    today_930am = now.replace(hour=9, minute=30, second=0, microsecond=0)
    today_4pm = now.replace(hour=16, minute=0, second=0, microsecond=0)

    # If before market open, show yesterday's data
    if now < today_930am:
        end_date = now - timedelta(days=1)
        end_date = end_date.replace(hour=16, minute=0, second=0, microsecond=0)
        start_date = end_date.replace(hour=9, minute=30)
    else:
        start_date = today_930am
        end_date = min(now, today_4pm)

    # Convert to milliseconds since epoch
    start_ms = int(start_date.timestamp() * 1000)
    end_ms = int(end_date.timestamp() * 1000)

    headers = {
        'Authorization': f"Bearer {token_data['access_token']}",
        'Accept': 'application/json'
    }

    params = {
        'symbol': symbol.upper(),
        'periodType': 'day',
        'period': 1,
        'frequencyType': 'minute',
        'frequency': 1,
        'startDate': start_ms,
        'endDate': end_ms,
        'needExtendedHoursData': 'true',
        'needPreviousClose': 'true'
    }

    try:
        response = requests.get(url, headers=headers, params=params)

        if response.status_code == 200:
            data = response.json()

            # Format response for frontend
            if 'candles' in data:
                candles = data['candles']

                # Process candles for charting
                chart_data = {
                    'symbol': data.get('symbol', symbol.upper()),
                    'candles': [],
                    'previousClose': data.get('previousClose', 0)
                }

                for candle in candles:
                    chart_data['candles'].append({
                        'datetime': candle.get('datetime', 0),
                        'open': candle.get('open', 0),
                        'high': candle.get('high', 0),
                        'low': candle.get('low', 0),
                        'close': candle.get('close', 0),
                        'volume': candle.get('volume', 0)
                    })

                # Add current quote if available
                quote_url = f"https://api.schwabapi.com/marketdata/v1/quotes"
                quote_params = {'symbols': symbol.upper()}
                quote_response = requests.get(quote_url, headers=headers, params=quote_params)

                if quote_response.status_code == 200:
                    quote_data = quote_response.json()
                    if symbol.upper() in quote_data:
                        quote = quote_data[symbol.upper()]['quote']
                        chart_data['currentPrice'] = quote.get('lastPrice', 0)
                        chart_data['bid'] = quote.get('bidPrice', 0)
                        chart_data['ask'] = quote.get('askPrice', 0)
                        chart_data['dayHigh'] = quote.get('highPrice', 0)
                        chart_data['dayLow'] = quote.get('lowPrice', 0)
                        chart_data['volume'] = quote.get('totalVolume', 0)

                print(json.dumps(chart_data))
            else:
                print(json.dumps({'error': 'No candle data available', 'response': data}))
        else:
            print(json.dumps({'error': f'API request failed: {response.status_code}', 'details': response.text}))
    except Exception as e:
        print(json.dumps({'error': f'Exception: {str(e)}'}))

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(json.dumps({'error': 'Usage: python fetch_intraday_chart.py <symbol>'}))
        sys.exit(1)

    symbol = sys.argv[1]
    fetch_intraday_data(symbol)