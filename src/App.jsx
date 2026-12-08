import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Processes from './pages/Processes.jsx';
import Simulator from './pages/Simulator.jsx';
import Results from './pages/Results.jsx';
import Compare from './pages/Compare.jsx';
import History from './pages/History.jsx';
import Settings from './pages/Settings.jsx';
import LiveScheduling from './pages/LiveScheduling.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Topbar />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/processes" element={<Processes />} />
            <Route path="/simulator" element={<Simulator />} />
            <Route path="/live-scheduling" element={<LiveScheduling />} />
            <Route path="/results" element={<Results />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
