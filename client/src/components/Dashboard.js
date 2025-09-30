import React, { useState, useMemo } from 'react';
import WatchlistTable from './WatchlistTable';
import MarketOverview from './MarketOverview';
import FilterPanel from './FilterPanel';
import NewsPanel from './NewsPanel';

const Dashboard = ({ data }) => {
  const [activeTab, setActiveTab] = useState('small_cap_gappers');
  const [selectedStock, setSelectedStock] = useState(null);
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 10000,
    minGap: -100,
    maxGap: 1000,
    minVolume: 0,
    minRelVolume: 0,
    newsFilter: 'all',
    sortBy: 'gap_pct',
    sortDesc: true
  });

  const watchlists = {
    small_cap_gappers: { name: '📈 Small Cap Gappers', key: 'small_cap_gappers' },
    large_cap_gappers: { name: '💼 Large Cap Gappers', key: 'large_cap_gappers' },
    gap_downs: { name: '📉 Gap Downs', key: 'gap_downs' },
    low_float_runners: { name: '🚀 Low Float', key: 'low_float_runners' },
    penny_stock_movers: { name: '🪙 Penny Stocks', key: 'penny_stock_movers' }
  };

  // Get current watchlist data
  const currentWatchlist = useMemo(() => {
    if (!data?.top_movers?.[activeTab]) return [];

    let stocks = [...data.top_movers[activeTab]];

    // Apply filters
    stocks = stocks.filter(stock => {
      if (stock.price < filters.minPrice || stock.price > filters.maxPrice) return false;
      if (stock.gap_pct < filters.minGap || stock.gap_pct > filters.maxGap) return false;
      if (filters.minVolume > 0 && stock.volume < filters.minVolume) return false;

      // Calculate relative volume if possible
      if (filters.minRelVolume > 0 && stock.avg_volume > 0) {
        const relVol = stock.volume / stock.avg_volume;
        if (relVol < filters.minRelVolume) return false;
      }

      // News filter
      if (filters.newsFilter === 'with_news' && !stock.has_news) return false;
      if (filters.newsFilter === 'no_news' && stock.has_news) return false;

      return true;
    });

    // Apply sorting
    stocks.sort((a, b) => {
      const aVal = a[filters.sortBy] || 0;
      const bVal = b[filters.sortBy] || 0;
      return filters.sortDesc ? bVal - aVal : aVal - bVal;
    });

    return stocks;
  }, [data, activeTab, filters]);

  return (
    <div>
      {/* Market Overview */}
      <MarketOverview data={data} />

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {Object.entries(watchlists).map(([key, watchlist]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`py-2 px-4 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {watchlist.name}
                {data?.top_movers?.[key] && (
                  <span className="ml-2 bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                    {data.top_movers[key].length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Filter Panel */}
            <div className="col-span-3">
              <FilterPanel filters={filters} onFilterChange={setFilters} />
            </div>

            {/* Table */}
            <div className="col-span-9">
              <WatchlistTable
                stocks={currentWatchlist}
                watchlistName={watchlists[activeTab].name}
                onStockClick={(stock) => setSelectedStock(stock.symbol)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* News Panel */}
      {selectedStock && (
        <NewsPanel
          symbol={selectedStock}
          onClose={() => setSelectedStock(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;