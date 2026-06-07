import React, { useEffect, useState, useCallback } from 'react';
import { cameraAPI } from '../api/api';
import { getSocket } from '../services/socket';
import SummaryCards from '../components/SummaryCards';
import ZoneCard from '../components/ZoneCard';
import Loader from '../components/Loader';
import { showOfflineAlert } from '../components/OfflineAlertToast';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [zones, setZones] = useState([]);
  const [totals, setTotals] = useState({ total: 0, online: 0, offline: 0 });
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);

  const fetchSummary = useCallback(async () => {
    try {
      const res = await cameraAPI.getZoneSummary();
      const { zones: zoneData, totals: totalsData } = res.data.data;
      setZones(zoneData);
      setTotals(totalsData);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();

    const socket = getSocket();

    const handleDashboardUpdate = (data) => {
      if (Array.isArray(data)) {
        const newTotals = data.reduce(
          (acc, z) => {
            acc.total += z.total;
            acc.online += z.online;
            acc.offline += z.offline;
            return acc;
          },
          { total: 0, online: 0, offline: 0 }
        );
        setZones(data);
        setTotals(newTotals);
        setLastUpdated(new Date());
      }
    };

    const handleOfflineAlert = (alertData) => {
      showOfflineAlert(alertData);
    };

    socket.on('dashboardUpdate', handleDashboardUpdate);
    socket.on('cameraOfflineAlert', handleOfflineAlert);

    return () => {
      socket.off('dashboardUpdate', handleDashboardUpdate);
      socket.off('cameraOfflineAlert', handleOfflineAlert);
    };
  }, [fetchSummary]);

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h1 className="page-title">CCTV Health Dashboard</h1>
            <p className="page-subtitle">
              Real-time monitoring across {zones.length} zones
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            {lastUpdated && (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Updated: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
            <button
              className="btn btn-outline-custom btn-sm mt-1"
              onClick={fetchSummary}
              title="Refresh data"
            >
              ↻ Refresh
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          className="alert mb-3"
          style={{
            background: 'var(--offline-bg)',
            border: '1px solid var(--offline-color)',
            color: 'var(--offline-color)',
            borderRadius: '8px',
            fontSize: '0.85rem',
            padding: '0.75rem 1rem',
          }}
        >
          {error} —{' '}
          <button
            className="btn btn-link p-0"
            style={{ color: 'var(--offline-color)', fontSize: '0.85rem' }}
            onClick={fetchSummary}
          >
            Retry
          </button>
        </div>
      )}

      <SummaryCards totals={totals} />

      <div className="section-header">
        <span className="section-title">Zone Overview</span>
        <span className="section-badge">{zones.length} zones</span>
      </div>

      {zones.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏢</div>
          <div className="empty-state-text">
            No zones found. Add cameras to get started.
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {zones.map((zone) => (
            <div key={zone._id} className="col-6 col-md-4 col-lg-3 col-xl-2">
              <ZoneCard zone={zone} />
            </div>
          ))}
        </div>
      )}

      {totals.offline > 0 && (
        <div className="mt-4">
          <div className="section-header">
            <span className="section-title" style={{ color: 'var(--offline-color)' }}>
              🔴 Zones with Offline Cameras
            </span>
          </div>
          <div className="custom-table-wrapper">
            <table className="table custom-table mb-0">
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>Total</th>
                  <th>Online</th>
                  <th>Offline</th>
                  <th>Offline %</th>
                </tr>
              </thead>
              <tbody>
                {zones
                  .filter((z) => z.offline > 0)
                  .sort((a, b) => b.offline - a.offline)
                  .map((zone) => (
                    <tr key={zone._id}>
                      <td style={{ fontWeight: '500' }}>{zone._id}</td>
                      <td>{zone.total}</td>
                      <td style={{ color: 'var(--online-color)' }}>{zone.online}</td>
                      <td style={{ color: 'var(--offline-color)', fontWeight: '600' }}>
                        {zone.offline}
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="custom-progress" style={{ width: '80px' }}>
                            <div
                              className="custom-progress-bar offline"
                              style={{
                                width: `${((zone.offline / zone.total) * 100).toFixed(0)}%`,
                              }}
                            />
                          </div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--offline-color)' }}>
                            {((zone.offline / zone.total) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
