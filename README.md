# Trading Dashboard

A real-time trading dashboard for monitoring WSB trades, premarket scanners, and live option pricing. Built with React, Node.js, and Schwab API integration.

## Features

- **📊 Trending Dashboard**: Track Reddit/WSB trades with live P&L calculations
- **🔴 Live Option Pricing**: Real-time option prices fetched from Schwab API
- **📈 Stock Price Updates**: Automatic price updates for share positions
- **📰 News Integration**: Multi-source news aggregation
- **⚡ Auto-Refresh**: Background updates every 60 seconds without disrupting view
- **🎯 Trade Tracking**: Monitor OPEN and CLOSED positions with detailed analytics

## Quick Start

### 1. Install Dependencies
```bash
npm install
cd client && npm install && cd ..
```

### 2. Configure Schwab API
Create `schwab.json`:
```json
{
  "api_key": "YOUR_API_KEY",
  "api_secret": "YOUR_API_SECRET"
}
```

### 3. Authenticate
```bash
python3 authenticate_schwab.py
```

### 4. Setup Trade Data
```bash
cp data/wsb_live_trades.template.json data/wsb_live_trades.json
# Edit wsb_live_trades.json with your trades
```

### 5. Run
```bash
cd client && npm run build && cd ..
node server.js
```

Dashboard: **http://localhost:3001**

## How It Works

- **Options**: Fetches live prices from Schwab option chains using symbol + strike + expiry
- **Shares**: Fetches current stock quotes
- **Auto-refresh**: Updates every 60s in background without clearing screen
- **Token Management**: Automatic refresh for 7 days (schwab-py)

## Documentation

See full documentation for:
- API endpoints
- Data format
- Configuration options
- Troubleshooting

Built with ❤️ for traders
