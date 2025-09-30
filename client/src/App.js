import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import toast, { Toaster } from 'react-hot-toast';
import Dashboard from './components/Dashboard';
import ScanList from './components/ScanList';
import UploadSection from './components/UploadSection';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || '';

function App() {
  const [scans, setScans] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(60);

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
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                📈 Pre-Market Scanner Dashboard
              </h1>
              {currentData && (
                <span className="ml-4 text-sm text-gray-500">
                  Last scan: {format(new Date(currentData.timestamp), 'MMM dd, yyyy HH:mm')}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="mr-2"
                />
                Auto-refresh
              </label>

              {autoRefresh && (
                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(Number(e.target.value))}
                  className="px-3 py-1 border rounded"
                >
                  <option value={30}>30s</option>
                  <option value={60}>1m</option>
                  <option value={120}>2m</option>
                  <option value={300}>5m</option>
                </select>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-3">
            <UploadSection onUpload={handleUpload} />
            <ScanList
              scans={scans}
              selectedScan={selectedScan}
              onSelectScan={loadScan}
              onDeleteScan={deleteScan}
            />
          </div>

          {/* Main Content */}
          <div className="col-span-9">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : currentData ? (
              <Dashboard data={currentData} />
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-500">No scan selected. Upload a scan or select from the list.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;