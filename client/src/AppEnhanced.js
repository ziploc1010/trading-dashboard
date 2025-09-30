import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import NewsView from './components/NewsView';
import TradeDetailsPanel from './components/TradeDetailsPanel';
import './AppEnhanced.css';

const API_URL = process.env.REACT_APP_API_URL || '';

function AppEnhanced() {
  const [scans, setScans] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(60);
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedStock, setSelectedStock] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Fetch available scans
  const fetchScans = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/scans`);
      setScans(response.data);

      // Auto-select latest scan if none selected
      if (!selectedScan && response.data.length > 0) {
        loadScan(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching scans:', error);
      toast.error('Failed to fetch scans');
    }
  };

  // Load specific scan data
  const loadScan = async (scanId) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/scans/${scanId}`);
      setCurrentData(response.data);
      setSelectedScan(scanId);
      toast.success('Scan loaded successfully');
    } catch (error) {
      console.error('Error loading scan:', error);
      toast.error('Failed to load scan');
    } finally {
      setLoading(false);
    }
  };

  // Delete scan
  const deleteScan = async (scanId) => {
    if (!window.confirm('Are you sure you want to delete this scan?')) return;

    try {
      await axios.delete(`${API_URL}/api/scans/${scanId}`);
      toast.success('Scan deleted');

      // Refresh scans list
      fetchScans();

      // Clear current data if deleted scan was selected
      if (selectedScan === scanId) {
        setSelectedScan(null);
        setCurrentData(null);
      }
    } catch (error) {
      console.error('Error deleting scan:', error);
      toast.error('Failed to delete scan');
    }
  };

  // Handle file upload
  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append('scanFile', file);

    try {
      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Scan uploaded successfully');

      // Refresh scans and load the new one
      await fetchScans();
      loadScan(response.data.id);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload scan');
    }
  };

  // Initial load
  useEffect(() => {
    fetchScans();
  }, []);

  // Auto-refresh
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(() => {
        fetchScans();
        if (selectedScan) {
          loadScan(selectedScan);
        }
      }, refreshInterval * 1000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval, selectedScan]);

  return (
    <div className="app-container">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <button
            className="menu-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            ☰
          </button>
          <h1 className="logo">🦔 Hedgehog Trading</h1>
        </div>

        <div className="header-center">
          <div className="time-range">
            <span>Pre-Market Scanner Dashboard</span>
            {currentData && (
              <span className="scan-time">
                Last scan: {format(new Date(currentData.timestamp), 'MMM dd, HH:mm')}
              </span>
            )}
          </div>
        </div>

        <div className="header-right">
          <div className="header-stats">
            <div className="stat-item">
              <label>Total Stocks</label>
              <value>{currentData?.summary?.total_stocks || 0}</value>
            </div>
            <div className="stat-item">
              <label>Active Movers</label>
              <value>{currentData?.summary?.high_volume || 0}</value>
            </div>
          </div>

          <div className="auto-refresh-controls">
            <label className="refresh-toggle">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              <span>Auto-refresh</span>
            </label>

            {autoRefresh && (
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="refresh-select"
              >
                <option value={30}>30s</option>
                <option value={60}>1m</option>
                <option value={120}>2m</option>
                <option value={300}>5m</option>
              </select>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="main-layout">
        {/* Sidebar */}
        <Sidebar
          collapsed={sidebarCollapsed}
          activeView={activeView}
          onNavigate={setActiveView}
          scans={scans}
          selectedScan={selectedScan}
          onSelectScan={loadScan}
          onDeleteScan={deleteScan}
          onUpload={handleUpload}
          currentData={currentData}
        />

        {/* Main Content */}
        <main className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading scan data...</p>
            </div>
          ) : (
            <>
              {activeView === 'dashboard' && currentData && (
                <Dashboard
                  data={currentData}
                  onSelectStock={setSelectedStock}
                />
              )}

              {activeView === 'news' && (
                <NewsView
                  stocks={currentData?.top_movers?.small_cap_gappers || []}
                  selectedStock={selectedStock}
                  onSelectStock={setSelectedStock}
                />
              )}

              {!currentData && (
                <div className="empty-state">
                  <div className="empty-state-content">
                    <h2>No scan selected</h2>
                    <p>Upload a scan or select from the list in the sidebar.</p>
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {/* Right Panel - Trade Details */}
        {selectedStock && (
          <aside className="sidebar-right">
            <TradeDetailsPanel
              stock={selectedStock}
              onClose={() => setSelectedStock(null)}
            />
          </aside>
        )}
      </div>

      {/* Status Bar */}
      <footer className="status-bar">
        <div className="status-left">
          <div className="connection-status">
            <span className={`status-dot ${currentData ? 'online' : 'offline'}`}></span>
            <span>{currentData ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        <div className="status-center">
          <button className="refresh-btn" onClick={() => fetchScans()}>
            ↻ Refresh Data
          </button>
        </div>

        <div className="status-right">
          <span>{currentData?.summary?.total_stocks || 0} stocks scanned</span>
        </div>
      </footer>
    </div>
  );
}

export default AppEnhanced;