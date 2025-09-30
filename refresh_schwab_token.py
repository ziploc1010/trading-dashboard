#!/usr/bin/env python3
"""
Refresh Schwab access token using the refresh token from .env
"""

import os
import json
import requests
import base64
from datetime import datetime, timedelta
from dotenv import load_dotenv
import time
import re

load_dotenv()

def update_env_file(key, value):
    """Add or update a key in .env file"""
    env_path = '.env'

    # Read current .env
    if os.path.exists(env_path):
        with open(env_path, 'r') as f:
            lines = f.readlines()
    else:
        lines = []

    # Check if key exists
    key_exists = False
    for i, line in enumerate(lines):
        if line.startswith(f"{key}="):
            lines[i] = f"{key}={value}\n"
            key_exists = True
            break

    # If key doesn't exist, append it
    if not key_exists:
        lines.append(f"{key}={value}\n")

    # Write back
    with open(env_path, 'w') as f:
        f.writelines(lines)

def refresh_schwab_token():
    """Refresh the Schwab access token using token from .env"""

    # Get refresh token from .env
    refresh_token = os.getenv('SCHWAB_REFRESH_TOKEN')

    if not refresh_token:
        print("❌ SCHWAB_REFRESH_TOKEN not found in .env")
        print("Run: python setup_schwab_tokens_to_env.py")
        return None

    print(f"🔄 Using refresh token from .env: {refresh_token[:20]}...")

    # Get credentials from .env
    api_key = os.getenv('SCHWAB_API_KEY')
    api_secret = os.getenv('SCHWAB_API_SECRET')

    if not api_key or not api_secret:
        print("❌ Missing SCHWAB_API_KEY or SCHWAB_API_SECRET in .env")
        return None

    # Create auth header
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

    url = "https://api.schwabapi.com/v1/oauth/token"

    print(f"🔐 Refreshing token with Schwab API...")
    response = requests.post(url, headers=headers, data=data)

    if response.status_code == 200:
        new_token = response.json()
        print("✅ Token refreshed successfully!")

        # Extract tokens
        access_token = new_token.get('access_token')
        new_refresh_token = new_token.get('refresh_token', refresh_token)  # Use old refresh token if new one not provided
        expires_in = new_token.get('expires_in', 1800)

        # Save to .env
        update_env_file('SCHWAB_ACCESS_TOKEN', access_token)
        update_env_file('SCHWAB_REFRESH_TOKEN', new_refresh_token)

        print(f"💾 New tokens saved to .env")
        print(f"   Access token: {access_token[:20]}...")
        print(f"   Expires in: {expires_in} seconds ({expires_in/3600:.1f} hours)")
        print(f"   Token type: {new_token.get('token_type', 'Unknown')}")

        return new_token

    else:
        print(f"❌ Failed to refresh token: {response.status_code}")
        print(f"Response: {response.text}")
        return None

def test_new_token(access_token):
    """Test the new token with a simple API call"""
    print("\n🧪 Testing new token...")

    url = "https://api.schwabapi.com/marketdata/v1/quotes"
    params = {'symbols': 'SPY'}
    headers = {
        'Authorization': f'Bearer {access_token}',
        'Accept': 'application/json'
    }

    response = requests.get(url, params=params, headers=headers)

    if response.status_code == 200:
        data = response.json()
        print("✅ Token is working!")

        if 'SPY' in data and 'quote' in data['SPY']:
            quote = data['SPY']['quote']
            print(f"\nSPY Quote:")
            print(f"  Last Price: ${quote.get('lastPrice', 'N/A')}")
            print(f"  Change: ${quote.get('netChange', 'N/A')} ({quote.get('netPercentChangeInDouble', 'N/A')}%)")
            print(f"  Volume: {quote.get('totalVolume', 'N/A'):,}")

        return True
    else:
        print(f"❌ Token test failed: {response.status_code}")
        return False

if __name__ == "__main__":
    print("="*60)
    print("SCHWAB TOKEN REFRESH")
    print("="*60)

    new_token = refresh_schwab_token()

    if new_token:
        success = test_new_token(new_token['access_token'])

        if success:
            print("\n✅ SUCCESS! Your Schwab API is now ready to use!")
            print("\nYou can now run:")
            print("  python test_schwab_data_fetch.py")
            print("  python schwab_trade_ideas_scanner.py")
        else:
            print("\n⚠️ Token was refreshed but API test failed")
    else:
        print("\n❌ Could not refresh token")
        print("Please check your SCHWAB_API_KEY and SCHWAB_API_SECRET in .env")