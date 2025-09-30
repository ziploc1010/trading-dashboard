import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MarketOverview = ({ data }) => {
  if (!data || !data.summary) return null;

  const { summary, total_scanned } = data;

  // Prepare data for pie chart
  const pieData = [
    { name: 'Penny Stocks', value: summary.penny_stocks || 0, color: '#8B5CF6' },
    { name: 'Small Caps', value: summary.small_caps || 0, color: '#10B981' },
    { name: 'Large Caps', value: summary.large_caps || 0, color: '#3B82F6' },
    { name: 'Gap Downs', value: summary.gap_downs || 0, color: '#EF4444' }
  ].filter(item => item.value > 0);

  // Calculate gap distribution for all stocks
  const calculateGapDistribution = () => {
    if (!data.top_movers) return [];

    const allStocks = [];
    Object.values(data.top_movers).forEach(watchlist => {
      allStocks.push(...watchlist);
    });

    // Create gap ranges
    const ranges = [
      { range: '<-5%', min: -100, max: -5, count: 0 },
      { range: '-5% to -2%', min: -5, max: -2, count: 0 },
      { range: '-2% to 0%', min: -2, max: 0, count: 0 },
      { range: '0% to 2%', min: 0, max: 2, count: 0 },
      { range: '2% to 5%', min: 2, max: 5, count: 0 },
      { range: '5% to 10%', min: 5, max: 10, count: 0 },
      { range: '10% to 20%', min: 10, max: 20, count: 0 },
      { range: '>20%', min: 20, max: 1000, count: 0 }
    ];

    // Count stocks in each range
    allStocks.forEach(stock => {
      const gap = stock.gap_pct;
      const range = ranges.find(r => gap >= r.min && gap < r.max);
      if (range) range.count++;
    });

    return ranges.filter(r => r.count > 0);
  };

  const gapDistribution = calculateGapDistribution();

  return (
    <div className="bg-white rounded-lg shadow mb-6 p-6">
      <h2 className="text-xl font-semibold mb-4">Market Overview</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="bg-gray-50 rounded p-4">
          <div className="text-2xl font-bold text-gray-900">
            {total_scanned?.toLocaleString() || '0'}
          </div>
          <div className="text-sm text-gray-500">Stocks Scanned</div>
        </div>

        <div className="bg-green-50 rounded p-4">
          <div className="text-2xl font-bold text-green-600">
            {summary.small_caps || 0}
          </div>
          <div className="text-sm text-gray-500">Small Cap Gappers</div>
        </div>

        <div className="bg-blue-50 rounded p-4">
          <div className="text-2xl font-bold text-blue-600">
            {summary.large_caps || 0}
          </div>
          <div className="text-sm text-gray-500">Large Cap Gappers</div>
        </div>

        <div className="bg-red-50 rounded p-4">
          <div className="text-2xl font-bold text-red-600">
            {summary.gap_downs || 0}
          </div>
          <div className="text-sm text-gray-500">Gap Downs</div>
        </div>

        <div className="bg-purple-50 rounded p-4">
          <div className="text-2xl font-bold text-purple-600">
            {summary.penny_stocks || 0}
          </div>
          <div className="text-sm text-gray-500">Penny Movers</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Gap Distribution */}
        {gapDistribution.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Gap % Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={gapDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Category Distribution */}
        {pieData.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Category Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketOverview;