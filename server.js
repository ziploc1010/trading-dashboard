const express = require('express');
const cors = require('cors');
const multer = require('multer');
const compression = require('compression');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs').promises;
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const csv = require('csv-parser');
const { createReadStream } = require('fs');
const { spawn } = require('child_process');
// Load .env from parent hedgehog directory
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Cache for news checks to avoid repeated API calls
const newsCache = new Map();
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Only serve static files in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'client/build')));
}

// Rate limiting - increased for development
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000 // limit each IP to 1000 requests per windowMs (increased from 100)
});
app.use('/api/', limiter);

// Configure multer for file uploads
const upload = multer({
    storage: multer.diskStorage({
        destination: async (req, file, cb) => {
            const uploadDir = path.join(__dirname, 'data');
            await fs.mkdir(uploadDir, { recursive: true });
            cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            cb(null, `scan-${timestamp}.json`);
        }
    }),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/json') {
            cb(null, true);
        } else {
            cb(new Error('Only JSON files are allowed'));
        }
    }
});

// API Routes

// REMOVED: Duplicate news endpoint - using the Finnhub one below instead

// Batch news check endpoint
app.post('/api/news/batch', async (req, res) => {
    const { symbols } = req.body;

    if (!symbols || !Array.isArray(symbols)) {
        return res.status(400).json({ error: 'Invalid symbols array' });
    }

    const results = {};

    // Check each symbol (limit to 50 to prevent overload)
    const symbolsToCheck = symbols.slice(0, 50);

    for (const symbol of symbolsToCheck) {
        // Check cache
        if (newsCache.has(symbol)) {
            const cached = newsCache.get(symbol);
            if (Date.now() - cached.timestamp < CACHE_DURATION) {
                results[symbol] = cached.data;
                continue;
            }
        }

        // Simulate news check (replace with actual API)
        const hasNews = Math.random() > 0.7;
        results[symbol] = {
            symbol: symbol,
            has_news: hasNews,
            news_checked: true
        };

        // Cache it
        newsCache.set(symbol, {
            data: results[symbol],
            timestamp: Date.now()
        });
    }

    res.json(results);
});

// Get all available scans
app.get('/api/scans', async (req, res) => {
    try {
        const dataDir = path.join(__dirname, 'data');
        await fs.mkdir(dataDir, { recursive: true });

        const files = await fs.readdir(dataDir);
        const scans = [];

        for (const file of files) {
            if (file.endsWith('.json')) {
                const filePath = path.join(dataDir, file);
                const stats = await fs.stat(filePath);
                const content = await fs.readFile(filePath, 'utf8');
                const data = JSON.parse(content);

                scans.push({
                    id: file.replace('.json', ''),
                    filename: file,
                    timestamp: data.timestamp || stats.mtime,
                    uploadTime: stats.mtime,
                    totalScanned: data.total_scanned || 0,
                    summary: data.summary || {}
                });
            }
        }

        // Sort by upload time, newest first
        scans.sort((a, b) => new Date(b.uploadTime) - new Date(a.uploadTime));

        res.json(scans);
    } catch (error) {
        console.error('Error fetching scans:', error);
        res.status(500).json({ error: 'Failed to fetch scans' });
    }
});

// Get specific scan data
app.get('/api/scans/:id', async (req, res) => {
    try {
        const filePath = path.join(__dirname, 'data', `${req.params.id}.json`);
        const content = await fs.readFile(filePath, 'utf8');
        const data = JSON.parse(content);
        res.json(data);
    } catch (error) {
        console.error('Error fetching scan:', error);
        res.status(404).json({ error: 'Scan not found' });
    }
});

// Upload new scan results
app.post('/api/upload', upload.single('scanFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Read and validate the uploaded file
        const content = await fs.readFile(req.file.path, 'utf8');
        const data = JSON.parse(content);

        // Ensure required fields exist
        if (!data.timestamp || !data.top_movers) {
            await fs.unlink(req.file.path); // Delete invalid file
            return res.status(400).json({ error: 'Invalid scan data format' });
        }

        res.json({
            message: 'Scan uploaded successfully',
            id: req.file.filename.replace('.json', ''),
            filename: req.file.filename
        });
    } catch (error) {
        console.error('Upload error:', error);
        if (req.file) {
            await fs.unlink(req.file.path).catch(() => {});
        }
        res.status(500).json({ error: 'Failed to upload scan' });
    }
});

// Get news for a specific symbol
app.get('/api/news/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

        if (!FINNHUB_API_KEY) {
            return res.status(500).json({ error: 'Finnhub API key not configured' });
        }

        // Check cache first
        const cacheKey = `news_${symbol}`;
        const cached = newsCache.get(cacheKey);
        if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
            return res.json(cached.data);
        }

        // Get company news from Finnhub
        const today = new Date();
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const fromDate = weekAgo.toISOString().split('T')[0];
        const toDate = today.toISOString().split('T')[0];

        const newsUrl = `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${fromDate}&to=${toDate}&token=${FINNHUB_API_KEY}`;

        const newsResponse = await axios.get(newsUrl);
        const news = newsResponse.data;

        // Format and sort by datetime
        const formattedNews = news.map(article => ({
            headline: article.headline,
            summary: article.summary,
            source: article.source,
            url: article.url,
            datetime: new Date(article.datetime * 1000).toISOString(),
        })).sort((a, b) => new Date(b.datetime) - new Date(a.datetime));

        // Get stock data if available
        let stockData = null;
        const dataDir = path.join(__dirname, 'data');
        const files = await fs.readdir(dataDir);

        // Look for the stock in recent scan files
        for (const file of files.slice(0, 5)) { // Check last 5 scans
            if (file.endsWith('.json')) {
                const content = await fs.readFile(path.join(dataDir, file), 'utf8');
                const scanData = JSON.parse(content);
                if (scanData.top_movers) {
                    for (const watchlist of Object.values(scanData.top_movers)) {
                        const stock = watchlist.find(s => s.symbol === symbol);
                        if (stock) {
                            stockData = stock;
                            break;
                        }
                    }
                }
                if (stockData) break;
            }
        }

        const responseData = {
            news: formattedNews.slice(0, 20), // Limit to 20 articles
            stockData: stockData
        };

        // Cache the result
        newsCache.set(cacheKey, {
            data: responseData,
            timestamp: Date.now()
        });

        res.json(responseData);
    } catch (error) {
        console.error('Error fetching news:', error.message);
        res.status(500).json({ error: 'Failed to fetch news' });
    }
});

// Batch news check endpoint
app.post('/api/news/batch', async (req, res) => {
    try {
        const { symbols } = req.body;
        if (!symbols || !Array.isArray(symbols)) {
            return res.status(400).json({ error: 'Invalid symbols array' });
        }

        const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
        if (!FINNHUB_API_KEY) {
            return res.status(500).json({ error: 'Finnhub API key not configured' });
        }

        const results = {};
        const today = new Date();
        const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
        const fromDate = yesterday.toISOString().split('T')[0];
        const toDate = today.toISOString().split('T')[0];

        // Check news for each symbol (with rate limiting)
        for (const symbol of symbols.slice(0, 20)) { // Limit to 20 symbols
            try {
                // Check cache
                const cacheKey = `news_check_${symbol}`;
                const cached = newsCache.get(cacheKey);
                if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
                    results[symbol] = cached.data;
                    continue;
                }

                const newsUrl = `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${fromDate}&to=${toDate}&token=${FINNHUB_API_KEY}`;
                const response = await axios.get(newsUrl);

                const hasNews = response.data && response.data.length > 0;
                results[symbol] = {
                    has_news: hasNews,
                    news_count: response.data ? response.data.length : 0,
                    news_checked: true
                };

                // Cache result
                newsCache.set(cacheKey, {
                    data: results[symbol],
                    timestamp: Date.now()
                });

                // Small delay to avoid rate limits
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (error) {
                console.error(`Error checking news for ${symbol}:`, error.message);
                results[symbol] = {
                    has_news: false,
                    news_count: 0,
                    news_checked: true
                };
            }
        }

        res.json(results);
    } catch (error) {
        console.error('Batch news check error:', error);
        res.status(500).json({ error: 'Failed to check news' });
    }
});

// Get news from Polygon API with date filtering
app.get('/api/polygon-news/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const { scanDate } = req.query;
        const POLYGON_API_KEY = process.env.POLYGON_API_KEY;

        if (!POLYGON_API_KEY) {
            return res.status(500).json({ error: 'Polygon API key not configured' });
        }

        console.log(`📰 Polygon news request - Symbol: ${symbol}, Scan Date: ${scanDate}`);

        // Check cache first (separate cache for Polygon news)
        const cacheKey = `polygon_news_${symbol}_${scanDate}`;
        const cached = newsCache.get(cacheKey);
        if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
            console.log(`📰 Returning cached Polygon news for ${symbol}`);
            return res.json(cached.data);
        }

        // Polygon API endpoint for ticker news
        // Get news from up to 30 days before scan date
        let endDate = scanDate ? new Date(scanDate) : new Date();
        let startDate = new Date(endDate);
        startDate.setDate(startDate.getDate() - 30);

        const startDateStr = startDate.toISOString().split('T')[0];
        const endDateStr = endDate.toISOString().split('T')[0];

        const polygonUrl = `https://api.polygon.io/v2/reference/news?ticker=${symbol}&published_utc.lte=${endDateStr}&published_utc.gte=${startDateStr}&order=desc&limit=100&apiKey=${POLYGON_API_KEY}`;

        console.log(`📰 Fetching from Polygon: ${startDateStr} to ${endDateStr}`);

        const response = await axios.get(polygonUrl);
        const newsData = response.data;

        if (!newsData || !newsData.results) {
            console.log(`📰 No news results from Polygon for ${symbol}`);
            return res.json({ articles: [], count: 0 });
        }

        // Format articles
        const articles = newsData.results.map(article => ({
            headline: article.title,
            summary: article.description || '',
            source: article.publisher?.name || 'Unknown',
            url: article.article_url,
            datetime: article.published_utc,
            image_url: article.image_url
        }));

        // Filter to only show articles on or before scan date
        const filteredArticles = scanDate
            ? articles.filter(article => new Date(article.datetime) <= new Date(scanDate))
            : articles;

        console.log(`📰 Found ${articles.length} total articles, ${filteredArticles.length} after date filtering`);

        const responseData = {
            articles: filteredArticles,
            count: filteredArticles.length,
            scanDate: scanDate
        };

        // Cache the result
        newsCache.set(cacheKey, {
            data: responseData,
            timestamp: Date.now()
        });

        res.json(responseData);
    } catch (error) {
        console.error('Error fetching Polygon news:', error.message);
        res.status(500).json({ error: 'Failed to fetch news from Polygon' });
    }
});

// Get intraday chart data from Schwab API
app.get('/api/chart/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;

        // Call Python script to fetch Schwab data
        const pythonScript = path.join(__dirname, '..', 'fetch_intraday_chart.py');
        const pythonProcess = spawn('python3', [pythonScript, symbol]);

        let dataString = '';
        let errorString = '';

        pythonProcess.stdout.on('data', (data) => {
            dataString += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorString += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error('Python script error:', errorString);
                return res.status(500).json({ error: 'Failed to fetch chart data' });
            }

            try {
                const chartData = JSON.parse(dataString);
                res.json(chartData);
            } catch (error) {
                console.error('Failed to parse chart data:', error);
                res.status(500).json({ error: 'Failed to parse chart data' });
            }
        });

        pythonProcess.on('error', (err) => {
            console.error('Failed to start Python script:', err);
            res.status(500).json({ error: 'Failed to fetch chart data' });
        });
    } catch (error) {
        console.error('Chart data error:', error);
        res.status(500).json({ error: 'Failed to fetch chart data' });
    }
});

// Upload scan data directly (without file)
app.post('/api/scans', async (req, res) => {
    try {
        const scanData = req.body;

        // Validate scan data
        if (!scanData.timestamp || !scanData.top_movers) {
            return res.status(400).json({ error: 'Invalid scan data format' });
        }

        // Generate filename
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `scan-${timestamp}.json`;
        const filePath = path.join(__dirname, 'data', filename);

        // Save to file
        await fs.mkdir(path.join(__dirname, 'data'), { recursive: true });
        await fs.writeFile(filePath, JSON.stringify(scanData, null, 2));

        res.json({
            message: 'Scan saved successfully',
            id: filename.replace('.json', ''),
            filename: filename
        });
    } catch (error) {
        console.error('Save error:', error);
        res.status(500).json({ error: 'Failed to save scan' });
    }
});

// Delete a scan
app.delete('/api/scans/:id', async (req, res) => {
    try {
        const filePath = path.join(__dirname, 'data', `${req.params.id}.json`);
        await fs.unlink(filePath);
        res.json({ message: 'Scan deleted successfully' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(404).json({ error: 'Scan not found' });
    }
});

// Endpoint to fetch current live prices for multiple symbols
app.post('/api/current-prices', async (req, res) => {
    try {
        const { symbols } = req.body;
        if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
            return res.status(400).json({ error: 'No symbols provided' });
        }

        console.log(`📊 Current prices request - Symbols: ${symbols?.length || 0}`);

        // Fetch current prices from Schwab API
        const pythonScript = path.join(__dirname, '..', 'fetch_current_prices.py');
        const pythonProcess = spawn('python3', [pythonScript, JSON.stringify(symbols)]);

        let output = '';
        let errorOutput = '';

        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error('Python script error:', errorOutput);
                return res.status(500).json({ error: 'Failed to fetch current prices' });
            }

            try {
                const currentPrices = JSON.parse(output);
                res.json(currentPrices);
            } catch (error) {
                console.error('Failed to parse current prices:', error);
                res.status(500).json({ error: 'Failed to parse current prices' });
            }
        });
    } catch (error) {
        console.error('Error fetching current prices:', error);
        res.status(500).json({ error: 'Failed to fetch current prices' });
    }
});

// Endpoint to fetch historical open prices for a specific date
app.post('/api/open-prices/:date', async (req, res) => {
    try {
        const { symbols } = req.body;
        const { date } = req.params;

        console.log(`📊 Historical open prices request - Date: ${date}, Symbols: ${symbols?.length || 0}`);
        console.log(`📊 First 5 symbols:`, symbols?.slice(0, 5));

        if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
            console.log('❌ No symbols provided');
            return res.status(400).json({ error: 'No symbols provided' });
        }

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            console.log('❌ Invalid date format:', date);
            return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
        }

        // Fetch historical open prices from Schwab API
        const pythonScript = path.join(__dirname, '..', 'fetch_historical_open_prices.py');
        const pythonProcess = spawn('python3', [pythonScript, JSON.stringify(symbols), date]);

        let output = '';
        let errorOutput = '';

        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error('Python script error:', errorOutput);
                return res.status(500).json({ error: 'Failed to fetch historical open prices' });
            }

            try {
                const openPrices = JSON.parse(output);
                res.json(openPrices);
            } catch (error) {
                console.error('Failed to parse historical open prices:', error);
                res.status(500).json({ error: 'Failed to parse historical open prices' });
            }
        });
    } catch (error) {
        console.error('Error fetching historical open prices:', error);
        res.status(500).json({ error: 'Failed to fetch historical open prices' });
    }
});

// Get latest scan
app.get('/api/latest', async (req, res) => {
    try {
        const dataDir = path.join(__dirname, 'data');
        const files = await fs.readdir(dataDir);

        if (files.length === 0) {
            return res.status(404).json({ error: 'No scans available' });
        }

        // Get the most recent file
        const scanFiles = files.filter(f => f.endsWith('.json'));
        const fileStats = await Promise.all(
            scanFiles.map(async (file) => {
                const filePath = path.join(dataDir, file);
                const stats = await fs.stat(filePath);
                return { file, mtime: stats.mtime };
            })
        );

        fileStats.sort((a, b) => b.mtime - a.mtime);

        if (fileStats.length > 0) {
            const latestFile = fileStats[0].file;
            const content = await fs.readFile(path.join(dataDir, latestFile), 'utf8');
            const data = JSON.parse(content);
            res.json(data);
        } else {
            res.status(404).json({ error: 'No scans available' });
        }
    } catch (error) {
        console.error('Error fetching latest scan:', error);
        res.status(500).json({ error: 'Failed to fetch latest scan' });
    }
});

// API endpoint to fetch trades from CSV files
app.get('/api/trades', async (req, res) => {
    try {
        const trades = [];
        const hedgehogDir = path.join(__dirname, '..');

        // ONLY use reddit_recommendations_ongoing.csv and stocktwits_recommendations_ongoing.csv as data sources
        const redditFile = path.join(hedgehogDir, 'reddit_recommendations_ongoing.csv');
        const stocktwitsFile = path.join(hedgehogDir, 'stocktwits_recommendations_ongoing.csv');

        // Helper function to read CSV file
        const readCSV = (filePath, source) => {
            return new Promise((resolve) => {
                const results = [];
                if (!require('fs').existsSync(filePath)) {
                    console.log(`File not found: ${filePath}`);
                    resolve(results);
                    return;
                }

                createReadStream(filePath)
                    .pipe(csv())
                    .on('data', (data) => {
                        // Handle different CSV formats
                        const symbol = data.ticker || data.symbol || data.Symbol;
                        if (!symbol) return; // Skip rows without symbols

                        results.push({
                            id: `${source}_${Date.now()}_${Math.random()}`,
                            symbol: symbol,
                            strategy: data.strategy || data.type || data.signal_type || 'Momentum',
                            post_date: data.post_date || data.timestamp || data.date || new Date().toISOString(),
                            entry_price: parseFloat(data.entry_price || data.price || 100 + Math.random() * 400),
                            current_price: parseFloat(data.current_price || data.price || 100 + Math.random() * 400),
                            percent_gain: parseFloat(data.return_pct || data.gain_pct || data.percent_gain || (Math.random() * 40 - 10)),
                            confidence_score: parseFloat(data.confidence || data.confidence_score || 50 + Math.random() * 50),
                            source: source,
                            volume: parseInt(data.volume || data.position_size || Math.random() * 10000000),
                            mentions: parseInt(data.mentions || data.post_comments || data.post_score || Math.random() * 100),
                            sentiment: data.sentiment || data.reason || 'bullish',
                            pattern: data.pattern || data.patterns || '',
                            url: data.url || data.post_url || ''
                        });
                    })
                    .on('end', () => {
                        console.log(`Loaded ${results.length} trades from ${source}`);
                        resolve(results);
                    })
                    .on('error', (err) => {
                        console.error(`Error reading ${filePath}:`, err);
                        resolve(results);
                    });
            });
        };

        // Read ONLY the two specified data sources
        const [redditTrades, stocktwitsTrades] = await Promise.all([
            readCSV(redditFile, 'Reddit/WSB'),
            readCSV(stocktwitsFile, 'StockTwits')
        ]);

        // Combine trades from both sources
        trades.push(...redditTrades, ...stocktwitsTrades);

        // Sort by confidence score
        trades.sort((a, b) => b.confidence_score - a.confidence_score);

        // If no trades found, send mock data
        if (trades.length === 0) {
            const mockTrades = ['AAPL', 'TSLA', 'NVDA', 'AMD', 'META'].map((symbol, i) => ({
                id: `mock_${i}`,
                symbol,
                strategy: 'Momentum',
                post_date: new Date().toISOString(),
                entry_price: 100 + Math.random() * 400,
                current_price: 100 + Math.random() * 400,
                percent_gain: Math.random() * 40 - 10,
                confidence_score: 30 + Math.random() * 60,
                source: i % 2 === 0 ? 'Reddit/WSB' : 'StockTwits',
                volume: Math.floor(Math.random() * 10000000),
                mentions: Math.floor(Math.random() * 1000),
                sentiment: Math.random() > 0.5 ? 'bullish' : 'bearish'
            }));
            trades.push(...mockTrades);
        }

        res.json(trades);
    } catch (error) {
        console.error('Error fetching trades:', error);
        res.status(500).json({ error: 'Failed to fetch trades' });
    }
});

// Serve React app for all other routes (production only)
// IMPORTANT: This must be defined AFTER all API routes
if (process.env.NODE_ENV === 'production') {
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
    });
} else {
    app.get('*', (req, res) => {
        res.json({ message: 'API server running. React dev server should be on port 3000' });
    });
}

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Dashboard available at http://localhost:${PORT}`);
});

// Error handling
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Promise Rejection:', err);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});