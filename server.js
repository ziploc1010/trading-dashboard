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
        // Prevent caching so refreshes always get latest scans
        res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');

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

// Update scan data with fetched prices
app.post('/api/scans/:id/update-prices', async (req, res) => {
    try {
        const { stocks } = req.body;
        const filePath = path.join(__dirname, 'data', `${req.params.id}.json`);

        // Read existing data
        const content = await fs.readFile(filePath, 'utf8');
        const data = JSON.parse(content);

        // Update prices for matching stocks
        if (data.top_movers) {
            Object.keys(data.top_movers).forEach(category => {
                data.top_movers[category] = data.top_movers[category].map(stock => {
                    const updatedStock = stocks.find(s => s.symbol === stock.symbol);
                    if (updatedStock) {
                        return {
                            ...stock,
                            open_price: updatedStock.open_price || stock.open_price,
                            close_price: updatedStock.close_price || stock.close_price
                        };
                    }
                    return stock;
                });
            });
        }

        // Write back to file
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));

        res.json({ success: true });
    } catch (error) {
        console.error('Error updating scan prices:', error);
        res.status(500).json({ error: 'Failed to update prices' });
    }
});

// Save prices to scan file (used by PreMarketDashboard)
app.post('/api/save-scan-prices', async (req, res) => {
    try {
        const { scanFile, priceUpdates } = req.body;
        console.log('💾 save-scan-prices called - scanFile:', scanFile, 'priceUpdates:', Object.keys(priceUpdates || {}).length);

        if (!scanFile) {
            return res.status(400).json({ error: 'scanFile required' });
        }

        const filePath = path.join(__dirname, 'data', `${scanFile}.json`);
        console.log('💾 File path:', filePath);

        // Read existing data
        const content = await fs.readFile(filePath, 'utf8');
        const data = JSON.parse(content);

        // Update prices for matching stocks across all categories
        if (data.top_movers && priceUpdates) {
            Object.keys(data.top_movers).forEach(category => {
                data.top_movers[category] = data.top_movers[category].map(stock => {
                    const prices = priceUpdates[stock.symbol];
                    if (prices) {
                        console.log(`💾 Updating ${stock.symbol}: open=${prices.open_price}, close=${prices.close_price}`);
                        return {
                            ...stock,
                            open_price: prices.open_price || stock.open_price,
                            close_price: prices.close_price || stock.close_price,
                            high_price: prices.high_price || stock.high_price,
                            low_price: prices.low_price || stock.low_price
                        };
                    }
                    return stock;
                });
            });
        }

        // Write back to file
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));
        console.log('💾 Successfully saved prices to', filePath);

        res.json({ success: true, message: 'Prices saved successfully' });
    } catch (error) {
        console.error('💾 Error saving scan prices:', error);
        res.status(500).json({ error: 'Failed to save prices', details: error.message });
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

// Get historical open/close prices for a specific date
app.get('/api/historical-prices', async (req, res) => {
    try {
        const { symbol, date } = req.query;

        if (!symbol || !date) {
            return res.status(400).json({ error: 'Symbol and date parameters required' });
        }

        const SCHWAB_ACCESS_TOKEN = process.env.SCHWAB_ACCESS_TOKEN;
        if (!SCHWAB_ACCESS_TOKEN) {
            return res.status(500).json({ error: 'Schwab API not configured' });
        }

        // Get intraday data for that specific date
        const historyUrl = `https://api.schwabapi.com/marketdata/v1/pricehistory`;
        const params = new URLSearchParams({
            symbol: symbol,
            periodType: 'day',
            period: '1',
            frequencyType: 'minute',
            frequency: '1'
        });

        const response = await axios.get(`${historyUrl}?${params}`, {
            headers: {
                'Authorization': `Bearer ${SCHWAB_ACCESS_TOKEN}`,
                'Accept': 'application/json'
            },
            timeout: 10000
        });

        if (response.data && response.data.candles && response.data.candles.length > 0) {
            const candles = response.data.candles;

            // First candle = open, last candle = close (or current if market still open)
            const openPrice = candles[0].open;
            const closePrice = candles[candles.length - 1].close;

            res.json({
                symbol: symbol,
                date: date,
                open: openPrice,
                close: closePrice
            });
        } else {
            res.status(404).json({ error: 'No price data found' });
        }

    } catch (error) {
        console.error('Failed to fetch historical prices:', error.message);
        res.status(500).json({ error: 'Failed to fetch historical prices' });
    }
});

// Get news for a specific symbol (using multi-source aggregator)
app.get('/api/news/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;

        console.log(`📰 News request - Symbol: ${symbol}`);

        // Use Python news aggregator for multi-source news with deduplication
        const pythonScript = path.join(__dirname, '..', 'news_aggregator.py');
        const pythonProcess = spawn('python3', [pythonScript, symbol, '7']);

        let output = '';
        let errorOutput = '';

        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        pythonProcess.on('close', async (code) => {
            if (code !== 0) {
                console.error('News aggregator error:', errorOutput);
                return res.status(500).json({ error: 'Failed to fetch news' });
            }

            try {
                // Parse the JSON output from the aggregator
                const lines = output.trim().split('\n');
                const jsonLine = lines[lines.length - 1]; // Last line should be JSON
                const newsResult = JSON.parse(jsonLine);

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
                    news: newsResult.articles.slice(0, 30), // Return up to 30 articles
                    stockData: stockData,
                    total: newsResult.total,
                    from_cache: newsResult.from_cache,
                    sources: newsResult.sources
                };

                console.log(`📰 Found ${newsResult.total} articles (cache: ${newsResult.from_cache})`);
                if (newsResult.sources) {
                    console.log(`   Sources: Finnhub: ${newsResult.sources.finnhub}, Polygon: ${newsResult.sources.polygon}, Yahoo: ${newsResult.sources.yahoo}`);
                }

                res.json(responseData);
            } catch (error) {
                console.error('Failed to parse news aggregator output:', error);
                console.error('Output:', output);
                res.status(500).json({ error: 'Failed to parse news results' });
            }
        });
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
        // BUT: if scanDate is today, show all articles (no filtering)
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const isToday = scanDate === todayStr;

        // Only filter for historical dates (not today)
        const filteredArticles = isToday
            ? articles  // Show all articles for today's scans
            : articles.filter(article => new Date(article.datetime) <= new Date(scanDate + 'T23:59:59'));

        console.log(`📰 Found ${articles.length} total articles, ${filteredArticles.length} after date filtering (scanDate: ${scanDate}, isToday: ${isToday})`);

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
        const { date } = req.query;  // Optional date parameter (YYYY-MM-DD)

        console.log(`📊 Chart request - Symbol: ${symbol}, Date: ${date || 'current'}`);

        // Call Python script to fetch Schwab data
        const pythonScript = path.join(__dirname, '..', 'fetch_intraday_chart.py');
        const args = date ? [pythonScript, symbol, date] : [pythonScript, symbol];
        const pythonProcess = spawn('python3', args);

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
                console.log(`📊 Chart data returned: ${chartData.candles?.length || 0} candles`);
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
                console.log(`📊 Python returned ${Object.keys(openPrices).length} prices`);
                console.log(`📊 Sample price data:`, openPrices[Object.keys(openPrices)[0]]);
                res.json(openPrices);
            } catch (error) {
                console.error('Failed to parse historical open prices:', error);
                console.error('Python output:', output);
                res.status(500).json({ error: 'Failed to parse historical open prices' });
            }
        });
    } catch (error) {
        console.error('Error fetching historical open prices:', error);
        res.status(500).json({ error: 'Failed to fetch historical open prices' });
    }
});

// Endpoint to save updated prices to scan file
app.post('/api/save-scan-prices', async (req, res) => {
    try {
        const { scanFile, priceUpdates } = req.body;

        console.log(`💾 Save prices request - File: ${scanFile}, Updates: ${Object.keys(priceUpdates || {}).length}`);

        if (!scanFile || !priceUpdates) {
            return res.status(400).json({ error: 'Missing scanFile or priceUpdates' });
        }

        // Read the scan file
        const scanPath = path.join(__dirname, '..', scanFile);

        if (!fs.existsSync(scanPath)) {
            console.error(`❌ Scan file not found: ${scanPath}`);
            return res.status(404).json({ error: 'Scan file not found' });
        }

        const scanData = JSON.parse(fs.readFileSync(scanPath, 'utf8'));

        // Update prices in all watchlists
        let updatedCount = 0;
        const watchlists = scanData.top_movers || scanData.watchlists || {};

        for (const [category, stocks] of Object.entries(watchlists)) {
            for (let i = 0; i < stocks.length; i++) {
                const stock = stocks[i];
                const priceUpdate = priceUpdates[stock.symbol];

                if (priceUpdate) {
                    if (priceUpdate.open_price !== undefined) stock.open_price = priceUpdate.open_price;
                    if (priceUpdate.close_price !== undefined) stock.close_price = priceUpdate.close_price;
                    if (priceUpdate.high_price !== undefined) stock.high_price = priceUpdate.high_price;
                    if (priceUpdate.low_price !== undefined) stock.low_price = priceUpdate.low_price;
                    updatedCount++;
                }
            }
        }

        // Write back to file
        fs.writeFileSync(scanPath, JSON.stringify(scanData, null, 2));

        console.log(`✅ Updated ${updatedCount} stocks in ${scanFile}`);
        res.json({ success: true, updated: updatedCount });
    } catch (error) {
        console.error('Error saving scan prices:', error);
        res.status(500).json({ error: 'Failed to save prices' });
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

// API endpoint to fetch WSB live portfolio (tracked trades with P&L)
app.get('/api/wsb-portfolio', async (req, res) => {
    try {
        const portfolioFile = path.join(__dirname, 'data', 'wsb_live_trades.json');

        if (require('fs').existsSync(portfolioFile)) {
            const content = await fs.readFile(portfolioFile, 'utf8');
            const portfolio = JSON.parse(content);

            // Transform to match dashboard format
            const trades = portfolio.map((trade, i) => ({
                id: `wsb_${i}_${trade.symbol}`,
                symbol: trade.symbol,
                strategy: trade.strategy,
                post_date: trade.timestamp || trade.entry_date || new Date().toISOString(),
                buy_date: trade.entry_date || trade.timestamp,
                sell_date: trade.exit_date || null,  // Map exit_date to sell_date for frontend
                entry_price: trade.entry_price || 0,
                current_price: trade.current_price || 0,
                percent_gain: trade.status === 'CLOSED' ? trade.realized_pnl : trade.pnl_pct,
                confidence_score: trade.confidence || 0,
                source: 'Reddit/WSB',
                mentions: trade.post_score || 0,
                sentiment: trade.rationale || '',
                pattern: trade.patterns || '',
                status: trade.status || 'OPEN',
                strike: trade.strike,
                days_held: trade.days_held,
                realized_pnl: trade.realized_pnl,
                entry_date: trade.entry_date,
                exit_date: trade.exit_date,
                expiry: trade.expiry
            }));

            console.log(`Loaded ${trades.length} trades from WSB portfolio`);

            // Fetch live prices for OPEN positions
            const openTrades = trades.filter(t => t.status === 'OPEN');
            if (openTrades.length > 0) {
                // Separate stock and options positions
                const shareTrades = openTrades.filter(t => t.strategy && t.strategy.includes('SHARES'));
                const optionTrades = openTrades.filter(t => t.strategy && (t.strategy.includes('CALL') || t.strategy.includes('PUT')));

                // Fetch stock prices
                if (shareTrades.length > 0) {
                    const symbols = shareTrades.map(t => t.symbol);
                    console.log(`📊 Fetching stock prices for ${symbols.length} share positions: ${symbols.join(', ')}`);

                    try {
                        const pythonScript = path.join(__dirname, '..', 'fetch_current_prices.py');
                        const { spawn } = require('child_process');
                        const pythonProcess = spawn('python3', [pythonScript, JSON.stringify(symbols)]);

                        let priceOutput = '';
                        pythonProcess.stdout.on('data', (data) => {
                            priceOutput += data.toString();
                        });

                        await new Promise((resolve) => {
                            pythonProcess.on('close', (code) => {
                                if (code === 0 && priceOutput) {
                                    try {
                                        const prices = JSON.parse(priceOutput);
                                        trades.forEach(trade => {
                                            if (trade.status === 'OPEN' && trade.strategy && trade.strategy.includes('SHARES') && prices[trade.symbol]) {
                                                const priceData = prices[trade.symbol];
                                                trade.current_price = priceData.last_price || priceData.close || trade.current_price;
                                                if (trade.entry_price > 0) {
                                                    trade.percent_gain = parseFloat(((trade.current_price - trade.entry_price) / trade.entry_price * 100).toFixed(2));
                                                }
                                            }
                                        });
                                        console.log('✅ Updated stock prices for share positions');
                                    } catch (e) {
                                        console.log('⚠️ Failed to parse stock prices:', e.message);
                                    }
                                }
                                resolve();
                            });
                        });
                    } catch (priceError) {
                        console.log('⚠️ Could not fetch stock prices:', priceError.message);
                    }
                }

                // Fetch option prices
                if (optionTrades.length > 0) {
                    const options = optionTrades.map(t => ({
                        symbol: t.symbol,
                        strike: t.strike,
                        expiry: t.expiry,
                        type: t.strategy.includes('PUT') ? 'PUT' : 'CALL'
                    }));

                    console.log(`📈 Fetching option prices for ${options.length} option positions`);

                    try {
                        const pythonScript = path.join(__dirname, '..', 'fetch_option_prices.py');
                        const { spawn } = require('child_process');
                        const pythonProcess = spawn('python3', [pythonScript, JSON.stringify(options)]);

                        let priceOutput = '';
                        pythonProcess.stdout.on('data', (data) => {
                            priceOutput += data.toString();
                        });

                        await new Promise((resolve) => {
                            pythonProcess.on('close', (code) => {
                                if (code === 0 && priceOutput) {
                                    try {
                                        // Extract JSON from last line (script outputs logs before JSON)
                                        const lines = priceOutput.trim().split('\n');
                                        const jsonLine = lines[lines.length - 1];
                                        const optionPrices = JSON.parse(jsonLine);
                                        trades.forEach(trade => {
                                            if (trade.status === 'OPEN' && trade.strategy && (trade.strategy.includes('CALL') || trade.strategy.includes('PUT'))) {
                                                const optType = trade.strategy.includes('PUT') ? 'PUT' : 'CALL';
                                                const key = `${trade.symbol}_${trade.strike}_${trade.expiry}_${optType}`;

                                                if (optionPrices[key]) {
                                                    const optData = optionPrices[key];
                                                    // Use mark (mid of bid/ask) or last price
                                                    trade.current_price = optData.mark || optData.last || trade.current_price;
                                                    if (trade.entry_price > 0) {
                                                        trade.percent_gain = parseFloat(((trade.current_price - trade.entry_price) / trade.entry_price * 100).toFixed(2));
                                                    }
                                                }
                                            }
                                        });
                                        console.log('✅ Updated option prices for option positions');
                                    } catch (e) {
                                        console.log('⚠️ Failed to parse option prices:', e.message);
                                    }
                                }
                                resolve();
                            });
                        });
                    } catch (priceError) {
                        console.log('⚠️ Could not fetch option prices:', priceError.message);
                    }
                }
            }

            return res.json(trades);
        } else {
            console.log('WSB portfolio file not found');
            return res.json([]);
        }
    } catch (error) {
        console.error('Error fetching WSB portfolio:', error);
        res.status(500).json({ error: 'Failed to fetch portfolio' });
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