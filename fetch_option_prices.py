#!/usr/bin/env python3
"""
Fetch current option prices from Schwab API
Takes a JSON array of option specifications and returns current prices
"""

import sys
import json
import logging
from schwab_readonly_api import ReadOnlySchwabAPI
from datetime import datetime

# Configure logging to go to stderr, not stdout (so it doesn't mix with JSON output)
logging.basicConfig(
    level=logging.WARNING,  # Only show warnings and errors
    format='%(asctime)s - %(levelname)s - %(message)s',
    stream=sys.stderr
)

def fetch_option_prices(options):
    """
    Fetch option prices for a list of option specifications

    Args:
        options: List of dicts with {symbol, strike, expiry, type (CALL/PUT)}

    Returns:
        Dict mapping option key to price data
    """
    api = ReadOnlySchwabAPI(safety_mode=True)
    results = {}

    for opt in options:
        symbol = opt['symbol']
        strike = opt['strike']
        expiry = opt['expiry']
        opt_type = opt.get('type', 'CALL')  # Default to CALL

        # Create unique key for this option
        key = f"{symbol}_{strike}_{expiry}_{opt_type}"

        try:
            # Fetch option chain for this symbol
            # Note: API doesn't filter by expiry, so we get all expirations and filter
            contract_type = 'CALL' if opt_type == 'CALL' else 'PUT'
            chain = api.get_options_chain(symbol, contract_type=contract_type, strike_count=50)

            if not chain:
                results[key] = None
                continue

            # Navigate the option chain structure
            # Chain format: {callExpDateMap: {date: {strike: [options]}}, putExpDateMap: {...}}
            exp_map = chain.get('callExpDateMap' if opt_type == 'CALL' else 'putExpDateMap', {})

            if not exp_map:
                results[key] = None
                continue

            # Find the expiry date in the chain (format is "2025-11-14:21" where 21 is days to expiration)
            matching_dates = [k for k in exp_map.keys() if k.startswith(expiry)]

            if not matching_dates:
                # No exact match, try to find closest date
                results[key] = None
                continue

            exp_data = exp_map[matching_dates[0]]

            # Find the strike price (key format is like "3.5" or "180.0")
            strike_str = str(float(strike))
            if strike_str not in exp_data:
                # Try without decimal if it's a whole number
                if float(strike) == int(float(strike)):
                    strike_str = str(int(float(strike))) + ".0"

            if strike_str not in exp_data:
                # Try to find closest strike
                available_strikes = sorted([float(k) for k in exp_data.keys()])
                if available_strikes:
                    closest = min(available_strikes, key=lambda x: abs(x - float(strike)))
                    strike_str = str(closest)

            if strike_str in exp_data and len(exp_data[strike_str]) > 0:
                option_data = exp_data[strike_str][0]  # First contract at this strike

                results[key] = {
                    'symbol': symbol,
                    'strike': strike,
                    'expiry': expiry,
                    'type': opt_type,
                    'last': option_data.get('last', 0),
                    'bid': option_data.get('bid', 0),
                    'ask': option_data.get('ask', 0),
                    'mark': option_data.get('mark', 0),
                    'volume': option_data.get('totalVolume', 0),
                    'open_interest': option_data.get('openInterest', 0),
                    'iv': option_data.get('volatility', 0),
                    'delta': option_data.get('delta', 0),
                    'timestamp': datetime.now().isoformat()
                }
            else:
                results[key] = None

        except Exception as e:
            print(f"Error fetching {key}: {e}", file=sys.stderr)
            results[key] = None

    return results

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python fetch_option_prices.py '<JSON array of options>'")
        print("Example: python fetch_option_prices.py '[{\"symbol\":\"AAPL\",\"strike\":150,\"expiry\":\"2025-11-14\",\"type\":\"CALL\"}]'")
        sys.exit(1)

    try:
        options_input = json.loads(sys.argv[1])
        results = fetch_option_prices(options_input)
        print(json.dumps(results))
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)
