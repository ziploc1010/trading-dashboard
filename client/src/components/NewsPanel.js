import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, ExternalLink, TrendingUp, X } from 'lucide-react';

const NewsPanel = ({ symbol, onClose }) => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockData, setStockData] = useState(null);

  useEffect(() => {
    if (symbol) {
      fetchNews(symbol);
    }
  }, [symbol]);

  const fetchNews = async (sym) => {
    setLoading(true);
    try {
      // Fetch news from backend
      const response = await axios.get(`/api/news/${sym}`);
      setNews(response.data.news || []);
      setStockData(response.data.stockData || null);
    } catch (error) {
      console.error('Error fetching news:', error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (datetime) => {
    const date = new Date(datetime);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (!symbol) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xl font-bold">{symbol} News & Analysis</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Stock Overview */}
        {stockData && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-blue-100">Price</span>
              <div className="font-semibold text-lg">${stockData.price?.toFixed(2)}</div>
            </div>
            <div>
              <span className="text-blue-100">Gap</span>
              <div className={`font-semibold text-lg ${stockData.gap_pct >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                {stockData.gap_pct >= 0 ? '+' : ''}{stockData.gap_pct?.toFixed(2)}%
              </div>
            </div>
            <div>
              <span className="text-blue-100">Float</span>
              <div className="font-semibold">{stockData.float_millions?.toFixed(1)}M</div>
            </div>
            <div>
              <span className="text-blue-100">Rel Volume</span>
              <div className="font-semibold">{stockData.rel_volume?.toFixed(1)}x</div>
            </div>
          </div>
        )}
      </div>

      {/* News Content */}
      <div className="h-full overflow-y-auto pb-32">
        {loading ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : news.length > 0 ? (
          <div className="p-4">
            <div className="mb-3 text-sm text-gray-600">
              {news.length} recent news articles
            </div>
            {news.map((article, index) => (
              <div
                key={index}
                className="mb-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => window.open(article.url, '_blank')}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
                    {article.source}
                  </span>
                  <span className="text-xs text-gray-500 flex items-center">
                    <Clock size={12} className="mr-1" />
                    {formatTime(article.datetime)}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                  {article.headline}
                </h3>
                {article.summary && (
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {article.summary}
                  </p>
                )}
                <div className="mt-2 flex items-center text-xs text-blue-600 hover:text-blue-700">
                  <ExternalLink size={12} className="mr-1" />
                  Read full article
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-gray-500">
            <TrendingUp size={48} className="mb-4 text-gray-300" />
            <p className="text-center">No recent news found for {symbol}</p>
            <p className="text-sm text-center mt-2">Check back later for updates</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsPanel;