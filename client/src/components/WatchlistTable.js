import React, { useEffect, useState } from 'react';
import axios from 'axios';

const WatchlistTable = ({ stocks, watchlistName, onStockClick }) => {
  const [stocksWithNews, setStocksWithNews] = useState([]);
  const [newsData, setNewsData] = useState({});

  const formatNumber = (num) => {
    if (num >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(2)}B`;
    if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(2)}M`;
    if (num >= 1_000) return `$${(num / 1_000).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  const formatVolume = (num) => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
    return num.toString();
  };

  const calculateRelVolume = (volume, avgVolume) => {
    if (!avgVolume || avgVolume === 0) return 'N/A';
    return `${(volume / avgVolume).toFixed(2)}x`;
  };

  const calculate52WeekPosition = (price, high, low) => {
    if (!high || !low || high === low) return 'N/A';
    const position = ((price - low) / (high - low)) * 100;
    return `${position.toFixed(0)}%`;
  };

  // Fetch news data for visible stocks
  useEffect(() => {
    if (!stocks || stocks.length === 0) return;

    const fetchNewsData = async () => {
      // Get unique symbols from current stocks
      const symbols = stocks.slice(0, 20).map(s => s.symbol); // Check top 20 stocks

      try {
        const response = await axios.post('/api/news/batch', { symbols });
        setNewsData(response.data);
      } catch (error) {
        console.error('Error fetching news data:', error);
      }
    };

    fetchNewsData();
  }, [stocks]);

  // Merge news data with stocks
  useEffect(() => {
    if (Object.keys(newsData).length === 0) {
      setStocksWithNews(stocks);
      return;
    }

    const updatedStocks = stocks.map(stock => ({
      ...stock,
      has_news: newsData[stock.symbol]?.has_news || false,
      news_checked: newsData[stock.symbol]?.news_checked || false
    }));

    setStocksWithNews(updatedStocks);
  }, [stocks, newsData]);

  if (!stocksWithNews || stocksWithNews.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No stocks match the current filters
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">{watchlistName}</h3>
        <button
          onClick={() => {
            const csv = [
              ['Symbol', 'Price', 'Gap %', 'Volume', 'Rel Volume', 'News', 'Prev Close'],
              ...stocksWithNews.map(s => [
                s.symbol,
                s.price,
                s.gap_pct,
                s.volume,
                s.avg_volume ? (s.volume / s.avg_volume).toFixed(2) : 'N/A',
                s.has_news ? 'Yes' : 'No',
                s.prev_close || s.price / (1 + s.gap_pct / 100)
              ])
            ].map(row => row.join(',')).join('\n');

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${watchlistName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          📥 Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Symbol
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Gap %
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Volume
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rel Vol
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                52W Pos
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                News
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Chart
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {stocksWithNews.map((stock, index) => (
              <tr
                key={`${stock.symbol}-${index}`}
                className="hover:bg-gray-50 cursor-pointer"
                onClick={() => onStockClick && onStockClick(stock)}
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="font-semibold text-gray-900">{stock.symbol}</span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right text-gray-900">
                  ${stock.price.toFixed(2)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right">
                  <span className={`font-semibold ${stock.gap_pct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stock.gap_pct >= 0 ? '+' : ''}{stock.gap_pct.toFixed(1)}%
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right text-gray-900">
                  {formatVolume(stock.volume)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right text-gray-900">
                  {calculateRelVolume(stock.volume, stock.avg_volume)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right text-gray-900">
                  {calculate52WeekPosition(stock.price, stock['52wk_high'], stock['52wk_low'])}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-center">
                  {stock.has_news ? (
                    <span className="text-green-600 font-bold" title="Recent news available">📰</span>
                  ) : stock.news_checked ? (
                    <span className="text-gray-400" title="No recent news">-</span>
                  ) : (
                    <span className="text-gray-300" title="Checking...">...</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-center">
                  <a
                    href={`https://finance.yahoo.com/quote/${stock.symbol}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    📊
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WatchlistTable;