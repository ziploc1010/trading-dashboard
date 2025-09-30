# Trading Dashboard

A comprehensive trading dashboard for analyzing premarket stock movers, viewing historical scans, tracking live prices, and accessing market news.

## Features

- **Premarket Scanner Dashboard**: View top movers across multiple categories (Small Cap Gappers, High Volume Movers, etc.)
- **Historical Scan Support**: Load and analyze historical scan data with accurate OHLC prices
- **Live Price Updates**: Auto-refreshing current prices for today's scans
- **News Integration**: Polygon API integration for historical news articles
- **Interactive Charts**: Intraday candlestick charts powered by D3.js
- **Price Tracking**: Three-column price display (OPEN, CLOSE, LAST) with accurate percentage calculations
- **Schwab API Integration**: Automatic token refresh for seamless data fetching

## Setup

### Prerequisites
- Node.js 14+
- Python 3.8+
- Schwab API credentials
- Polygon API key (optional, for news)

### Installation

1. Clone the repository
2. Install server dependencies: `npm install`
3. Install client dependencies: `cd client && npm install && cd ..`
4. Create a `.env` file with your API credentials
5. Install Python dependencies: `pip install requests python-dotenv`

### Running Locally

```bash
# Start the server
node server.js

# Start the React client (in another terminal)
cd client && npm start
```

Dashboard available at `http://localhost:3000`

## License

MIT
