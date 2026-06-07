import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cameraAPI } from '../api/api';
import { getSocket } from '../services/socket';
import CameraTable from '../components/CameraTable';
import Loader from '../components/Loader';

const ZonePage = () => {
  const { zone } = useParams();
  const decodedZone = decodeURIComponent(zone);

  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchCameras = useCallback(async () => {
    try {
      const res = await cameraAPI.getByZone(decodedZone);
      setCameras(res.data.data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [decodedZone]);

  useEffect(() => {
    setLoading(true);
    fetchCameras();
  }, [fetchCameras]);

  useEffect(() => {
    const socket = getSocket();

    const handleStatusChange = (data) => {
      if (data.zone !== decodedZone) return;
      setCameras((prev) =>
        prev.map((cam) =>
          cam._id === data._id
            ? { ...cam, status: data.status, lastUpdated: data.lastUpdated }
            : cam
        )
      );
      setLastUpdated(new Date());
    };

    socket.on('statusChange', handleStatusChange);

    return () => {
      socket.off('statusChange', handleStatusChange);
    };
  }, [decodedZone]);

  const filteredCameras = cameras.filter((cam) => {
    const matchStatus = filter === 'all' || cam.status.toLowerCase() === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      cam.name.toLowerCase().includes(q) ||
      cam.ipAddress.includes(q) ||
      cam.area.toLowerCase().includes(q) ||
      cam.location.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const online = cameras.filter((c) => c.status === 'Online').length;
  const offline = cameras.filter((c) => c.status === 'Offline').length;

  if (loading) return <Loader text={`Loading ${decodedZone}...`} />;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
              <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                Dashboard
              </Link>{' '}
              / {decodedZone}
            </div>
            <h1 className="page-title">{decodedZone}</h1>
            <p className="page-subtitle">
              {cameras.length} cameras &bull;{' '}
              <span style={{ color: 'var(--online-color)' }}>{online} online</span> &bull;{' '}
              <span style={{ color: 'var(--offline-color)' }}>{offline} offline</span>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            {lastUpdated && (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Updated: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
            <button className="btn btn-outline-custom btn-sm mt-1" onClick={fetchCameras}>
              ↻ Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="row g-3 mb-3">
        <div className="col-4">
          <div className="stat-card total" style={{ padding: '0.75rem' }}>
            <div className="stat-value" style={{ fontSize: '1.6rem' }}>{cameras.length}</div>
            <div className="stat-label">Total</div>
          </div>
        </div>
        <div className="col-4">
          <div className="stat-card online" style={{ padding: '0.75rem' }}>
            <div className="stat-value" style={{ fontSize: '1.6rem' }}>{online}</div>
            <div className="stat-label">Online</div>
          </div>
        </div>
        <div className="col-4">
          <div className="stat-card offline" style={{ padding: '0.75rem' }}>
            <div className="stat-value" style={{ fontSize: '1.6rem' }}>{offline}</div>
            <div className="stat-label">Offline</div>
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
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="filter-row mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-6">
            <input
              type="text"
              className="form-control custom-input"
              placeholder="Search cameras..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-4">
            <select
              className="form-select custom-input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Status ({cameras.length})</option>
              <option value="online">Online ({online})</option>
              <option value="offline">Offline ({offline})</option>
            </select>
          </div>
          <div className="col-12 col-md-2 text-end">
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {filteredCameras.length} shown
            </span>
          </div>
        </div>
      </div>

      <CameraTable cameras={filteredCameras} />
    </div>
  );
};

export default ZonePage;
