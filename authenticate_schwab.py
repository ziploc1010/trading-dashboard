#!/usr/bin/env python3
"""
Schwab Browser Authentication - SIMPLE AND RELIABLE
Just run this script when you need to re-authenticate (every 7 days)
"""

import json
import os
from schwab.auth import easy_client

# Get credentials from schwab.json
with open('schwab.json') as f:
    profile = json.load(f)

API_KEY = profile['api_key']
API_SECRET = profile['api_secret']
CALLBACK_URL = 'https://127.0.0.1:8182'
TOKEN_PATH = 'schwab_token.json'

print("="*60)
print("SCHWAB BROWSER AUTHENTICATION")
print("="*60)
print(f"API Key: {API_KEY[:10]}...")
print(f"Callback URL: {CALLBACK_URL}")
print(f"Token Path: {TOKEN_PATH}")
print("="*60)

# Delete old token if it exists to force fresh auth
if os.path.exists(TOKEN_PATH):
    print(f"\n🗑️  Removing old token: {TOKEN_PATH}")
    os.remove(TOKEN_PATH)

print("\n🔐 Opening browser for Schwab authentication...")
print("Steps:")
print("1. Your browser will open")
print("2. Log into Schwab and approve access")
print("3. Accept the SSL certificate warning (this is normal)")
print("4. The token will be saved automatically")
print("="*60)

try:
    # Use interactive=False to skip the "Press ENTER" prompt
    # This makes it work reliably in all environments
    client = easy_client(
        api_key=API_KEY,
        app_secret=API_SECRET,
        callback_url=CALLBACK_URL,
        token_path=TOKEN_PATH,
        interactive=False
    )

    print("\n✅ Authentication successful!")
    print(f"✅ Token saved to: {TOKEN_PATH}")

    # Test the connection
    print("\n🧪 Testing API connection...")
    response = client.get_quotes('SPY')
    if response.status_code == 200:
        print("✅ API connection verified!")
        print("✅ All Schwab scripts will now work for 7 days")
    else:
        print(f"⚠️ API test returned status: {response.status_code}")

except Exception as e:
    print(f"\n❌ Error: {e}")
    print("\nTroubleshooting:")
    print("1. Make sure you completed the browser login")
    print("2. Make sure you accepted the SSL certificate warning")
    print("3. Check that the callback URL in your Schwab app matches: https://127.0.0.1:8182")
    print("4. Try running again: python authenticate_schwab.py")
