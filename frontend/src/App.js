import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';
import './styles/custom.css';

import AppNavbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ZonePage from './pages/ZonePage';
import CameraManagement from './pages/CameraManagement';
import DowntimeHistory from './pages/DowntimeHistory';
import Reports from './pages/Reports';

import { getSocket } from './services/socket';
import { showOfflineAlert } from './components/OfflineAlertToast';

const App = () => {
  useEffect(() => {
    const socket = getSocket();

    const handleOfflineAlert = (alertData) => {
      showOfflineAlert(alertData);
    };

    socket.on('cameraOfflineAlert', handleOfflineAlert);

    return () => {
      socket.off('cameraOfflineAlert', handleOfflineAlert);
    };
  }, []);

  return (
    <Router>
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <AppNavbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/zone/:zone" element={<ZonePage />} />
          <Route path="/cameras" element={<CameraManagement />} />
          <Route path="/downtime" element={<DowntimeHistory />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </div>

      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable={false}
        pauseOnHover
        theme="dark"
        limit={5}
      />
    </Router>
  );
};

export default App;
