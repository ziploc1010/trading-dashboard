import React from 'react';
import './TradeDetailsPanel.css';

const TradeDetailsPanel = ({ stock, onClose }) => {
  if (!stock) return null;

  const getChangeClass = (value) => {
    if (value > 0) return 'positive';
    if (value < 0) return 'negative';
    return 'neutral';
  };

  const formatVolume = (volume) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(2)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(2)}K`;
    }
    return volume.toString();
  };

  const calculateRelativeVolume = () => {
    if (stock.avg_volume && stock.avg_volume > 0) {
      return (stock.volume / stock.avg_volume).toFixed(2);
    }
    return 'N/A';
  };

  return (
    <div className="trade-details-panel">
      <div className="panel">
        <div className="panel-header">
          <h3>Trade Details</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="panel-content">
          {/* Stock Header */}
          <div className="stock-header">
            <div className="stock-symbol">{stock.symbol}</div>
            <div className="stock-name">{stock.name || 'Company Name'}</div>
          </div>

          {/* Price Section */}
          <div className="details-section">
            <h4>Price Information</h4>
            <div className="details-grid">
              <div className="detail-row">
                <span className="detail-label">Current Price</span>
                <span className="detail-value">${stock.price?.toFixed(2)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Previous Close</span>
                <span className="detail-value">${stock.previous_close?.toFixed(2)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Gap %</span>
                <span className={`detail-value ${getChangeClass(stock.gap_pct)}`}>
                  {stock.gap_pct > 0 ? '+' : ''}{stock.gap_pct?.toFixed(2)}%
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Day Range</span>
                <span className="detail-value">
                  ${stock.low?.toFixed(2)} - ${stock.high?.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Volume Section */}
          <div className="details-section">
            <h4>Volume Analysis</h4>
            <div className="details-grid">
              <div className="detail-row">
                <span className="detail-label">Volume</span>
                <span className="detail-value">{formatVolume(stock.volume)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Avg Volume</span>
                <span className="detail-value">{formatVolume(stock.avg_volume || 0)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Relative Volume</span>
                <span className="detail-value highlight">{calculateRelativeVolume()}x</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">$ Volume</span>
                <span className="detail-value">
                  ${((stock.price * stock.volume) / 1000000).toFixed(2)}M
                </span>
              </div>
            </div>
          </div>

          {/* Technical Indicators */}
          <div className="details-section">
            <h4>Technical Indicators</h4>
            <div className="details-grid">
              <div className="detail-row">
                <span className="detail-label">52W High</span>
                <span className="detail-value">${stock.high_52w?.toFixed(2) || 'N/A'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">52W Low</span>
                <span className="detail-value">${stock.low_52w?.toFixed(2) || 'N/A'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Market Cap</span>
                <span className="detail-value">
                  ${stock.market_cap ? (stock.market_cap / 1000000000).toFixed(2) + 'B' : 'N/A'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Float</span>
                <span className="detail-value">
                  {stock.float_shares ? formatVolume(stock.float_shares) : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* News Indicator */}
          {stock.has_news && (
            <div className="details-section">
              <h4>News & Catalysts</h4>
              <div className="news-indicator">
                <span className="news-badge">📰 News Available</span>
                <p className="news-hint">
                  Recent news detected. Check the News tab for details.
                </p>
              </div>
            </div>
          )}

          {/* Trading Actions */}
          <div className="details-section actions-section">
            <button className="action-btn primary">
              Add to Watchlist
            </button>
            <button className="action-btn secondary">
              Set Alert
            </button>
            <button className="action-btn secondary">
              View Chart
            </button>
          </div>

          {/* Risk Indicators */}
          <div className="risk-indicators">
            <h4>Risk Assessment</h4>
            <div className="risk-grid">
              {stock.gap_pct > 20 && (
                <span className="risk-badge high">Extended Gap</span>
              )}
              {stock.volume < 100000 && (
                <span className="risk-badge medium">Low Volume</span>
              )}
              {stock.price < 1 && (
                <span className="risk-badge high">Penny Stock</span>
              )}
              {calculateRelativeVolume() > 5 && (
                <span className="risk-badge medium">High Rel Volume</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradeDetailsPanel;