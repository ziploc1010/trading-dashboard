import React from 'react';

const FilterPanel = ({ filters, onFilterChange }) => {
  const handleChange = (field, value) => {
    onFilterChange({
      ...filters,
      [field]: value
    });
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <h3 className="font-semibold text-gray-700 mb-4">Filters</h3>

      {/* Price Range */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Price Range
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={filters.minPrice}
            onChange={(e) => handleChange('minPrice', Number(e.target.value))}
            placeholder="Min"
            className="px-3 py-2 border rounded"
            step="0.1"
          />
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(e) => handleChange('maxPrice', Number(e.target.value))}
            placeholder="Max"
            className="px-3 py-2 border rounded"
            step="0.1"
          />
        </div>
      </div>

      {/* Gap Range */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Gap % Range
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={filters.minGap}
            onChange={(e) => handleChange('minGap', Number(e.target.value))}
            placeholder="Min"
            className="px-3 py-2 border rounded"
            step="1"
          />
          <input
            type="number"
            value={filters.maxGap}
            onChange={(e) => handleChange('maxGap', Number(e.target.value))}
            placeholder="Max"
            className="px-3 py-2 border rounded"
            step="1"
          />
        </div>
      </div>

      {/* Min Volume */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Min Volume
        </label>
        <input
          type="number"
          value={filters.minVolume}
          onChange={(e) => handleChange('minVolume', Number(e.target.value))}
          placeholder="0"
          className="w-full px-3 py-2 border rounded"
          step="100000"
        />
      </div>

      {/* Min Relative Volume */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Min Relative Volume
        </label>
        <input
          type="number"
          value={filters.minRelVolume}
          onChange={(e) => handleChange('minRelVolume', Number(e.target.value))}
          placeholder="0"
          className="w-full px-3 py-2 border rounded"
          step="0.5"
          min="0"
        />
      </div>

      {/* News Filter */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          News Filter
        </label>
        <select
          value={filters.newsFilter || 'all'}
          onChange={(e) => handleChange('newsFilter', e.target.value)}
          className="w-full px-3 py-2 border rounded"
        >
          <option value="all">All Stocks</option>
          <option value="with_news">With News Only</option>
          <option value="no_news">No News Only</option>
        </select>
      </div>

      {/* Sort Options */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Sort By
        </label>
        <select
          value={filters.sortBy}
          onChange={(e) => handleChange('sortBy', e.target.value)}
          className="w-full px-3 py-2 border rounded"
        >
          <option value="gap_pct">Gap %</option>
          <option value="volume">Volume</option>
          <option value="price">Price</option>
        </select>
      </div>

      {/* Sort Direction */}
      <div className="mb-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={filters.sortDesc}
            onChange={(e) => handleChange('sortDesc', e.target.checked)}
            className="mr-2"
          />
          <span className="text-sm text-gray-700">Sort Descending</span>
        </label>
      </div>

      {/* Reset Button */}
      <button
        onClick={() => {
          onFilterChange({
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
        }}
        className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
      >
        Reset Filters
      </button>
    </div>
  );
};

export default FilterPanel;