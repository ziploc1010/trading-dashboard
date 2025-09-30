import React, { useState } from 'react';
import { format } from 'date-fns';
import './Sidebar.css';

const Sidebar = ({
  collapsed,
  activeView,
  onNavigate,
  scans,
  selectedScan,
  onSelectScan,
  onDeleteScan,
  onUpload,
  currentData
}) => {
  const [uploadHover, setUploadHover] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      onUpload(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setUploadHover(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      onUpload(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setUploadHover(true);
  };

  const handleDragLeave = () => {
    setUploadHover(false);
  };

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      description: 'Pre-market scanner results'
    },
    {
      id: 'news',
      label: 'News & Sentiment',
      icon: '📰',
      description: 'Latest market news'
    },
    {
      id: 'watchlist',
      label: 'Watchlist',
      icon: '⭐',
      description: 'Your saved stocks'
    },
    {
      id: 'alerts',
      label: 'Alerts',
      icon: '🔔',
      description: 'Price & volume alerts'
    }
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Navigation Section */}
      <div className="sidebar-section">
        <div className="section-header">
          <h3>{!collapsed && 'Navigation'}</h3>
        </div>
        <nav className="navigation">
          {navigationItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : ''}
            >
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && (
                <div className="nav-content">
                  <span className="nav-label">{item.label}</span>
                  <span className="nav-description">{item.description}</span>
                </div>
              )}
            </button>
          ))}
        </nav>
      </div>

      {!collapsed && (
        <>
          {/* Upload Section */}
          <div className="sidebar-section">
            <div className="section-header">
              <h3>Upload Scan</h3>
            </div>
            <div
              className={`upload-zone ${uploadHover ? 'hover' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <input
                type="file"
                id="file-upload"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label htmlFor="file-upload" className="upload-label">
                <span className="upload-icon">📤</span>
                <span className="upload-text">Drop file or click to upload</span>
              </label>
            </div>
          </div>

          {/* Scans List Section */}
          <div className="sidebar-section scans-section">
            <div className="section-header">
              <h3>Recent Scans</h3>
              <span className="scan-count">{scans.length}</span>
            </div>
            <div className="scans-list">
              {scans.length === 0 ? (
                <div className="empty-scans">
                  <p>No scans available</p>
                </div>
              ) : (
                scans.map(scan => (
                  <div
                    key={scan.id}
                    className={`scan-item ${selectedScan === scan.id ? 'selected' : ''}`}
                  >
                    <button
                      className="scan-button"
                      onClick={() => onSelectScan(scan.id)}
                    >
                      <div className="scan-info">
                        <span className="scan-name">{scan.name || 'Scan'}</span>
                        <span className="scan-date">
                          {format(new Date(scan.timestamp), 'MMM dd, HH:mm')}
                        </span>
                      </div>
                      <span className="scan-stocks">
                        {scan.totalStocks || 0} stocks
                      </span>
                    </button>
                    <button
                      className="scan-delete"
                      onClick={() => onDeleteScan(scan.id)}
                      title="Delete scan"
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Market Stats Section */}
          {currentData && (
            <div className="sidebar-section">
              <div className="section-header">
                <h3>Market Overview</h3>
              </div>
              <div className="market-stats">
                <div className="stat-row">
                  <span className="stat-label">Gap Ups</span>
                  <span className="stat-value positive">
                    {currentData.summary?.gap_up || 0}
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Gap Downs</span>
                  <span className="stat-value negative">
                    {currentData.summary?.gap_down || 0}
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">High Volume</span>
                  <span className="stat-value">
                    {currentData.summary?.high_volume || 0}
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Avg Gap %</span>
                  <span className="stat-value">
                    {currentData.summary?.avg_gap?.toFixed(2) || 0}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </aside>
  );
};

export default Sidebar;