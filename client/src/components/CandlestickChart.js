import React, { useMemo } from 'react';
import './CandlestickChart.css';

const CandlestickChart = ({ chartData }) => {
  const { candles, data, symbol, currentPrice, previousClose, dayHigh, dayLow, volume, loading, error } = chartData;

  const processedData = useMemo(() => {
    // Use candles if available (real Schwab data), otherwise use data points
    if (candles && candles.length > 0) {
      return {
        candles: candles.map(c => ({
          datetime: new Date(c.datetime),
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
          volume: c.volume
        })),
        maxPrice: Math.max(...candles.map(c => c.high)),
        minPrice: Math.min(...candles.map(c => c.low)),
        maxVolume: Math.max(...candles.map(c => c.volume))
      };
    } else if (data && data.length > 0) {
      // Convert simple data points to candles
      const mockCandles = [];
      for (let i = 0; i < data.length; i += 5) {
        const slice = data.slice(i, Math.min(i + 5, data.length));
        const prices = slice.map(d => d.price);
        mockCandles.push({
          datetime: slice[0].time,
          open: prices[0],
          high: Math.max(...prices),
          low: Math.min(...prices),
          close: prices[prices.length - 1],
          volume: slice.reduce((sum, d) => sum + (d.volume || 0), 0)
        });
      }
      return {
        candles: mockCandles,
        maxPrice: Math.max(...mockCandles.map(c => c.high)),
        minPrice: Math.min(...mockCandles.map(c => c.low)),
        maxVolume: Math.max(...mockCandles.map(c => c.volume || 0))
      };
    }
    return null;
  }, [candles, data]);

  if (loading) {
    return (
      <div className="chart-loading">
        <div className="chart-spinner"></div>
        <p>Loading chart data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="chart-error">
        <p>{error}</p>
      </div>
    );
  }

  if (!processedData || processedData.candles.length === 0) {
    return (
      <div className="chart-error">
        <p>No chart data available</p>
      </div>
    );
  }

  const { candles: processedCandles, maxPrice, minPrice, maxVolume } = processedData;
  const priceRange = maxPrice - minPrice || 1;
  const chartWidth = 800;
  const chartHeight = 400;
  const volumeHeight = 80;
  const padding = { top: 20, right: 80, bottom: 30, left: 10 };
  const candleWidth = Math.max(1, (chartWidth - padding.left - padding.right) / processedCandles.length - 2);

  return (
    <div className="candlestick-chart-container">
      <div className="chart-stats">
        <div className="stat">
          <span className="stat-label">Current:</span>
          <span className="stat-value">${currentPrice?.toFixed(2) || 'N/A'}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Prev Close:</span>
          <span className="stat-value">${previousClose?.toFixed(2) || 'N/A'}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Day High:</span>
          <span className="stat-value positive">${(dayHigh || maxPrice)?.toFixed(2)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Day Low:</span>
          <span className="stat-value negative">${(dayLow || minPrice)?.toFixed(2)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Volume:</span>
          <span className="stat-value">{volume ? (volume / 1000000).toFixed(2) + 'M' : 'N/A'}</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight + volumeHeight}`}
        className="candlestick-chart"
      >
        {/* Background */}
        <rect width={chartWidth} height={chartHeight + volumeHeight} fill="#1a1a1f" />

        {/* Grid lines */}
        <g className="grid">
          {[0, 0.25, 0.5, 0.75, 1].map(pct => {
            const y = padding.top + (chartHeight - padding.top - padding.bottom) * pct;
            return (
              <g key={pct}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={chartWidth - padding.right}
                  y2={y}
                  stroke="#2a2a2f"
                  strokeWidth="1"
                />
                <text
                  x={chartWidth - padding.right + 5}
                  y={y + 4}
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="start"
                >
                  ${(maxPrice - priceRange * pct).toFixed(2)}
                </text>
              </g>
            );
          })}
        </g>

        {/* Volume bars */}
        <g className="volume-bars">
          {processedCandles.map((candle, i) => {
            const x = padding.left + i * (candleWidth + 2);
            const volumeBarHeight = (candle.volume / maxVolume) * volumeHeight * 0.8;
            const isGreen = candle.close >= candle.open;

            return (
              <rect
                key={i}
                x={x}
                y={chartHeight + volumeHeight - volumeBarHeight}
                width={candleWidth}
                height={volumeBarHeight}
                fill={isGreen ? '#10b98133' : '#ef444433'}
              />
            );
          })}
        </g>

        {/* Candlesticks */}
        <g className="candlesticks">
          {processedCandles.map((candle, i) => {
            const x = padding.left + i * (candleWidth + 2) + candleWidth / 2;
            const openY = padding.top + ((maxPrice - candle.open) / priceRange) * (chartHeight - padding.top - padding.bottom);
            const closeY = padding.top + ((maxPrice - candle.close) / priceRange) * (chartHeight - padding.top - padding.bottom);
            const highY = padding.top + ((maxPrice - candle.high) / priceRange) * (chartHeight - padding.top - padding.bottom);
            const lowY = padding.top + ((maxPrice - candle.low) / priceRange) * (chartHeight - padding.top - padding.bottom);

            const isGreen = candle.close >= candle.open;
            const color = isGreen ? '#10b981' : '#ef4444';
            const bodyTop = Math.min(openY, closeY);
            const bodyHeight = Math.abs(openY - closeY) || 1;

            return (
              <g key={i}>
                {/* Wick */}
                <line
                  x1={x}
                  y1={highY}
                  x2={x}
                  y2={lowY}
                  stroke={color}
                  strokeWidth="1"
                />
                {/* Body */}
                <rect
                  x={x - candleWidth / 2}
                  y={bodyTop}
                  width={candleWidth}
                  height={bodyHeight}
                  fill={isGreen ? color : 'transparent'}
                  stroke={color}
                  strokeWidth="1"
                />
              </g>
            );
          })}
        </g>

        {/* Time labels */}
        <g className="time-labels">
          {processedCandles.filter((_, i) => i % Math.ceil(processedCandles.length / 6) === 0).map((candle, i) => {
            const x = padding.left + processedCandles.indexOf(candle) * (candleWidth + 2) + candleWidth / 2;
            const timeStr = candle.datetime instanceof Date ?
              candle.datetime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) :
              candle.datetime;

            return (
              <text
                key={i}
                x={x}
                y={chartHeight + 15}
                fill="#9ca3af"
                fontSize="10"
                textAnchor="middle"
              >
                {timeStr}
              </text>
            );
          })}
        </g>

        {/* Previous close line */}
        {previousClose && (
          <g>
            <line
              x1={padding.left}
              y1={padding.top + ((maxPrice - previousClose) / priceRange) * (chartHeight - padding.top - padding.bottom)}
              x2={chartWidth - padding.right}
              y2={padding.top + ((maxPrice - previousClose) / priceRange) * (chartHeight - padding.top - padding.bottom)}
              stroke="#fbbf24"
              strokeWidth="1"
              strokeDasharray="5,5"
              opacity="0.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

export default CandlestickChart;