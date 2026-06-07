import React from 'react';
import StatusBadge from './StatusBadge';

const CameraTable = ({ cameras, onEdit, onDelete, showActions = false }) => {
  const formatTime = (ts) => {
    if (!ts) return '—';
    return new Date(ts).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  if (!cameras || cameras.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📷</div>
        <div className="empty-state-text">No cameras found</div>
      </div>
    );
  }

  return (
    <div className="custom-table-wrapper">
      <div style={{ overflowX: 'auto' }}>
        <table className="table custom-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Camera Name</th>
              <th>Zone</th>
              <th>Area</th>
              <th>IP Address</th>
              <th>Location</th>
              <th>Status</th>
              <th>Last Updated</th>
              {showActions && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {cameras.map((cam, idx) => (
              <tr key={cam._id}>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{idx + 1}</td>
                <td style={{ fontWeight: '500' }}>{cam.name}</td>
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
                    {cam.zone}
                  </span>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{cam.area}</td>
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
                    {cam.ipAddress}
                  </code>
                </td>
                <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                  {cam.location}
                </td>
                <td>
                  <StatusBadge status={cam.status} />
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                  {formatTime(cam.lastUpdated)}
                </td>
                {showActions && (
                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-custom-primary"
                        onClick={() => onEdit(cam)}
                        title="Edit camera"
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-custom-danger"
                        onClick={() => onDelete(cam)}
                        title="Delete camera"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CameraTable;
