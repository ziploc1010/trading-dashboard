import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import PreMarketDashboard from './components/PreMarketDashboard';
import TrendingDashboard from './components/TrendingDashboard';
import './AppWithRouter.css';

function AppWithRouter() {
  return (
    <Router>
      <div className="app-root">
        {/* Global Navigation Header */}
        <header className="global-header">
          <div className="header-brand">
            <h1>🦔 Hedgehog Trading</h1>
          </div>
          <nav className="header-nav">
            <NavLink
              to="/dashboard/premarket"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              📊 Pre-Market Scanner
            </NavLink>
            <NavLink
              to="/dashboard/trending"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              🔥 Trending Stocks
            </NavLink>
          </nav>
          <div className="header-info">
            <span className="time">{new Date().toLocaleTimeString()}</span>
          </div>
        </header>

        {/* Routes */}
        <div className="app-content">
          <Routes>
            {/* Default redirect to premarket */}
            <Route path="/" element={<Navigate to="/dashboard/premarket" replace />} />

            {/* Pre-Market Scanner Dashboard */}
            <Route path="/dashboard/premarket" element={<PreMarketDashboard />} />

            {/* Trending Stocks Dashboard */}
            <Route path="/dashboard/trending" element={<TrendingDashboard />} />

            {/* Catch all - redirect to premarket */}
            <Route path="*" element={<Navigate to="/dashboard/premarket" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default AppWithRouter;