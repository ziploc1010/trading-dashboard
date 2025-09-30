import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, formatDistanceToNow } from 'date-fns';
import './NewsView.css';

const NewsView = ({ stocks, selectedStock, onSelectStock }) => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [selectedSymbol, setSelectedSymbol] = useState(null);

  // Mock news data - in production, fetch from news API
  useEffect(() => {
    // Simulate news loading
    setLoading(true);
    setTimeout(() => {
      const mockNews = generateMockNews(stocks);
      setNews(mockNews);
      setLoading(false);
    }, 500);
  }, [stocks]);

  const generateMockNews = (stockList) => {
    if (!stockList || stockList.length === 0) return [];

    const newsTemplates = [
      { source: 'Reuters', type: 'breaking' },
      { source: 'Bloomberg', type: 'analysis' },
      { source: 'CNBC', type: 'market' },
      { source: 'MarketWatch', type: 'earnings' },
      { source: 'WSJ', type: 'update' }
    ];

    const headlines = [
      'Reports Better-Than-Expected Earnings',
      'Announces Strategic Partnership',
      'Receives FDA Approval for New Drug',
      'Expands Operations in Asia',
      'Stock Surges on Volume Spike',
      'Insider Buying Detected',
      'Breaking Through Resistance Levels',
      'Unusual Options Activity Detected'
    ];

    return stockList.slice(0, 20).map((stock, index) => ({
      id: `news-${index}`,
      symbol: stock.symbol,
      headline: `${stock.symbol} ${headlines[index % headlines.length]}`,
      source: newsTemplates[index % newsTemplates.length].source,
      type: newsTemplates[index % newsTemplates.length].type,
      timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
      sentiment: Math.random() > 0.3 ? 'positive' : Math.random() > 0.5 ? 'negative' : 'neutral',
      summary: `Latest developments for ${stock.symbol} show ${
        stock.gap_pct > 0 ? 'positive momentum' : 'selling pressure'
      } with volume at ${(stock.volume / 1000000).toFixed(2)}M shares.`,
      impact: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low'
    }));
  };

  const filteredNews = news.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'high-impact') return item.impact === 'high';
    if (filter === 'positive') return item.sentiment === 'positive';
    if (filter === 'negative') return item.sentiment === 'negative';
    if (selectedSymbol) return item.symbol === selectedSymbol;
    return true;
  });

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return 'positive';
      case 'negative': return 'negative';
      default: return 'neutral';
    }
  };

  const getImpactBadge = (impact) => {
    switch (impact) {
      case 'high': return { text: 'HIGH IMPACT', class: 'impact-high' };
      case 'medium': return { text: 'MEDIUM', class: 'impact-medium' };
      default: return { text: 'LOW', class: 'impact-low' };
    }
  };

  return (
    <div className="news-view">
      {/* News Header */}
      <div className="news-header">
        <h2>📰 Market News & Sentiment</h2>
        <div className="news-filters">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All News</option>
            <option value="high-impact">High Impact</option>
            <option value="positive">Positive Sentiment</option>
            <option value="negative">Negative Sentiment</option>
          </select>

          {stocks && stocks.length > 0 && (
            <select
              value={selectedSymbol || ''}
              onChange={(e) => setSelectedSymbol(e.target.value || null)}
              className="filter-select"
            >
              <option value="">All Symbols</option>
              {stocks.slice(0, 20).map(stock => (
                <option key={stock.symbol} value={stock.symbol}>
                  {stock.symbol}
                </option>
              ))}
            </select>
          )}

          <button className="refresh-news-btn" onClick={() => generateMockNews(stocks)}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* News Content */}
      <div className="news-content">
        {loading ? (
          <div className="news-loading">
            <div className="loading-spinner"></div>
            <p>Loading news...</p>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="news-empty">
            <p>No news available for selected criteria</p>
          </div>
        ) : (
          <div className="news-grid">
            {filteredNews.map(item => (
              <article key={item.id} className="news-item">
                <div className="news-item-header">
                  <div className="news-meta">
                    <button
                      className="news-symbol"
                      onClick={() => {
                        const stock = stocks.find(s => s.symbol === item.symbol);
                        if (stock) onSelectStock(stock);
                      }}
                    >
                      {item.symbol}
                    </button>
                    <span className="news-source">{item.source}</span>
                    <span className="news-time">
                      {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                  <div className="news-badges">
                    <span className={`sentiment-badge ${getSentimentColor(item.sentiment)}`}>
                      {item.sentiment.toUpperCase()}
                    </span>
                    <span className={`impact-badge ${getImpactBadge(item.impact).class}`}>
                      {getImpactBadge(item.impact).text}
                    </span>
                  </div>
                </div>

                <h3 className="news-headline">{item.headline}</h3>
                <p className="news-summary">{item.summary}</p>

                <div className="news-item-footer">
                  <button className="news-action">Read More →</button>
                  <span className="news-type">{item.type}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* News Stats */}
      <div className="news-stats">
        <div className="stat">
          <span className="stat-label">Total News</span>
          <span className="stat-value">{filteredNews.length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Positive</span>
          <span className="stat-value positive">
            {filteredNews.filter(n => n.sentiment === 'positive').length}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Negative</span>
          <span className="stat-value negative">
            {filteredNews.filter(n => n.sentiment === 'negative').length}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">High Impact</span>
          <span className="stat-value">
            {filteredNews.filter(n => n.impact === 'high').length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default NewsView;