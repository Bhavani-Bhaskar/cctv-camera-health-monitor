import React from 'react';
import { useNavigate } from 'react-router-dom';

const ZoneCard = ({ zone }) => {
  const navigate = useNavigate();
  const offlinePercent =
    zone.total > 0 ? ((zone.offline / zone.total) * 100).toFixed(0) : 0;
  const onlinePercent =
    zone.total > 0 ? ((zone.online / zone.total) * 100).toFixed(0) : 0;

  return (
    <div
      className="zone-card"
      onClick={() => navigate(`/zone/${encodeURIComponent(zone._id)}`)}
      title={`View ${zone._id} cameras`}
    >
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="zone-card-title">{zone._id}</span>
        {zone.offline > 0 && (
          <span
            style={{
              background: 'var(--offline-bg)',
              color: 'var(--offline-color)',
              border: '1px solid rgba(248, 81, 73, 0.3)',
              fontSize: '0.72rem',
              padding: '2px 7px',
              borderRadius: '10px',
              fontWeight: '600',
            }}
          >
            {zone.offline} offline
          </span>
        )}
      </div>

      <div className="zone-stat">
        <span>Total</span>
        <strong>{zone.total}</strong>
      </div>
      <div className="zone-stat">
        <span style={{ color: 'var(--online-color)' }}>Online</span>
        <strong style={{ color: 'var(--online-color)' }}>{zone.online}</strong>
      </div>
      <div className="zone-stat">
        <span style={{ color: 'var(--offline-color)' }}>Offline</span>
        <strong style={{ color: 'var(--offline-color)' }}>{zone.offline}</strong>
      </div>

      <div className="custom-progress mt-2">
        <div
          className="custom-progress-bar online"
          style={{ width: `${onlinePercent}%` }}
        />
      </div>
      <div
        style={{
          fontSize: '0.72rem',
          color: 'var(--text-muted)',
          marginTop: '4px',
          textAlign: 'right',
        }}
      >
        {onlinePercent}% online
      </div>
    </div>
  );
};

export default ZoneCard;
