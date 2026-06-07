import React, { useEffect, useState, useCallback } from 'react';
import { downtimeAPI } from '../api/api';
import Loader from '../components/Loader';

const ZONES = [
  'Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E',
  'Zone F', 'Zone G', 'Zone H', 'Zone I', 'Zone J', 'Zone K',
];

const formatDuration = (minutes) => {
  if (minutes === null || minutes === undefined) return 'Ongoing';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const formatDt = (dt) => {
  if (!dt) return '—';
  return new Date(dt).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
};

const DowntimeHistory = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    zone: '',
    search: '',
    page: 1,
    limit: 20,
  });

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      if (filters.zone && filters.zone !== 'all') params.zone = filters.zone;
      if (filters.search) params.search = filters.search;
      params.page = filters.page;
      params.limit = filters.limit;

      const res = await downtimeAPI.getHistory(params);
      setRecords(res.data.data);
      setPagination(res.data.pagination);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(fetchHistory, 300);
    return () => clearTimeout(timer);
  }, [fetchHistory]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  const isLongDowntime = (minutes) => minutes !== null && minutes !== undefined && minutes > 1440;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h1 className="page-title">Downtime History</h1>
            <p className="page-subtitle">
              {pagination.total} total records
            </p>
          </div>
          <button className="btn btn-outline-custom btn-sm" onClick={fetchHistory}>
            ↻ Refresh
          </button>
        </div>
      </div>

      <div className="filter-row mb-3">
        <div className="row g-2">
          <div className="col-12 col-md-3">
            <label className="custom-label">From Date</label>
            <input
              type="date"
              className="form-control custom-input"
              value={filters.from}
              onChange={(e) => handleFilterChange('from', e.target.value)}
            />
          </div>
          <div className="col-12 col-md-3">
            <label className="custom-label">To Date</label>
            <input
              type="date"
              className="form-control custom-input"
              value={filters.to}
              onChange={(e) => handleFilterChange('to', e.target.value)}
            />
          </div>
          <div className="col-12 col-md-3">
            <label className="custom-label">Zone</label>
            <select
              className="form-select custom-input"
              value={filters.zone}
              onChange={(e) => handleFilterChange('zone', e.target.value)}
            >
              <option value="">All Zones</option>
              {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-3">
            <label className="custom-label">Search</label>
            <input
              type="text"
              className="form-control custom-input"
              placeholder="Camera, IP, area..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>
        </div>
        <div className="d-flex gap-2 mt-2">
          <button
            className="btn btn-outline-custom btn-sm"
            onClick={() =>
              setFilters({ from: '', to: '', zone: '', search: '', page: 1, limit: 20 })
            }
          >
            Clear Filters
          </button>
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

      {loading ? (
        <Loader text="Loading downtime records..." />
      ) : (
        <>
          <div className="custom-table-wrapper">
            <div style={{ overflowX: 'auto' }}>
              <table className="table custom-table mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Camera Name</th>
                    <th>Zone</th>
                    <th>Area</th>
                    <th>IP Address</th>
                    <th>Down Time</th>
                    <th>Up Time</th>
                    <th>Duration</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No downtime records found
                      </td>
                    </tr>
                  ) : (
                    records.map((rec, idx) => (
                      <tr
                        key={rec._id}
                        className={isLongDowntime(rec.durationMinutes) ? 'downtime-long' : ''}
                        title={isLongDowntime(rec.durationMinutes) ? 'Downtime exceeded 24 hours' : ''}
                      >
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                          {(filters.page - 1) * filters.limit + idx + 1}
                        </td>
                        <td style={{ fontWeight: '500' }}>{rec.cameraName}</td>
                        <td>
                          <span
                            style={{
                              background: 'var(--bg-secondary)',
                              border: '1px solid var(--border-color)',
                              padding: '2px 7px',
                              borderRadius: '4px',
                              fontSize: '0.78rem',
                            }}
                          >
                            {rec.zone}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{rec.area}</td>
                        <td>
                          <code
                            style={{
                              background: 'var(--bg-secondary)',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontSize: '0.8rem',
                              color: 'var(--accent-blue)',
                            }}
                          >
                            {rec.ipAddress}
                          </code>
                        </td>
                        <td style={{ color: 'var(--offline-color)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                          {formatDt(rec.downTime)}
                        </td>
                        <td style={{ color: 'var(--online-color)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                          {rec.upTime ? formatDt(rec.upTime) : '—'}
                        </td>
                        <td>
                          <span
                            style={{
                              fontSize: '0.82rem',
                              fontWeight: '500',
                              color: isLongDowntime(rec.durationMinutes)
                                ? 'var(--offline-color)'
                                : 'var(--text-primary)',
                            }}
                          >
                            {formatDuration(rec.durationMinutes)}
                            {isLongDowntime(rec.durationMinutes) && (
                              <span title=">24h" style={{ marginLeft: '4px' }}>⚠️</span>
                            )}
                          </span>
                        </td>
                        <td>
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: '10px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              background: rec.resolved ? 'var(--online-bg)' : 'var(--offline-bg)',
                              color: rec.resolved ? 'var(--online-color)' : 'var(--offline-color)',
                              border: `1px solid ${rec.resolved ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`,
                            }}
                          >
                            {rec.resolved ? 'Resolved' : 'Ongoing'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {pagination.pages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Page {pagination.page} of {pagination.pages} ({pagination.total} records)
              </span>
              <nav>
                <ul className="pagination custom-pagination mb-0">
                  <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => handlePageChange(1)}>«</button>
                  </li>
                  <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => handlePageChange(pagination.page - 1)}>‹</button>
                  </li>
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let p;
                    if (pagination.pages <= 5) p = i + 1;
                    else if (pagination.page <= 3) p = i + 1;
                    else if (pagination.page >= pagination.pages - 2) p = pagination.pages - 4 + i;
                    else p = pagination.page - 2 + i;
                    return (
                      <li key={p} className={`page-item ${pagination.page === p ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => handlePageChange(p)}>{p}</button>
                      </li>
                    );
                  })}
                  <li className={`page-item ${pagination.page === pagination.pages ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => handlePageChange(pagination.page + 1)}>›</button>
                  </li>
                  <li className={`page-item ${pagination.page === pagination.pages ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => handlePageChange(pagination.pages)}>»</button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DowntimeHistory;
