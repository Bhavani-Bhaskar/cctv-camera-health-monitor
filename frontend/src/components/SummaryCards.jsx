import React from 'react';

const SummaryCards = ({ totals }) => {
  const offlinePercent =
    totals.total > 0 ? ((totals.offline / totals.total) * 100).toFixed(1) : 0;
  const onlinePercent =
    totals.total > 0 ? ((totals.online / totals.total) * 100).toFixed(1) : 0;

  return (
    <div className="row g-3 mb-4">
      <div className="col-6 col-md-3">
        <div className="stat-card total">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <div className="stat-value">{totals.total}</div>
              <div className="stat-label">Total Cameras</div>
            </div>
            <div className="stat-icon">📷</div>
          </div>
        </div>
      </div>

      <div className="col-6 col-md-3">
        <div className="stat-card online">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <div className="stat-value">{totals.online}</div>
              <div className="stat-label">Online</div>
            </div>
            <div className="stat-icon">✅</div>
          </div>
          <div className="custom-progress mt-2">
            <div
              className="custom-progress-bar online"
              style={{ width: `${onlinePercent}%` }}
            />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {onlinePercent}% uptime
          </div>
        </div>
      </div>

      <div className="col-6 col-md-3">
        <div className="stat-card offline">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <div className="stat-value">{totals.offline}</div>
              <div className="stat-label">Offline</div>
            </div>
            <div className="stat-icon">🔴</div>
          </div>
          <div className="custom-progress mt-2">
            <div
              className="custom-progress-bar offline"
              style={{ width: `${offlinePercent}%` }}
            />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {offlinePercent}% down
          </div>
        </div>
      </div>

      <div className="col-6 col-md-3">
        <div className="stat-card" style={{ borderColor: offlinePercent > 20 ? 'var(--offline-color)' : 'var(--border-color)' }}>
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <div
                className="stat-value"
                style={{
                  color: offlinePercent > 20
                    ? 'var(--offline-color)'
                    : offlinePercent > 10
                    ? '#f0883e'
                    : 'var(--online-color)',
                }}
              >
                {offlinePercent}%
              </div>
              <div className="stat-label">Offline Rate</div>
            </div>
            <div className="stat-icon">📊</div>
          </div>
          <div className="custom-progress mt-2">
            <div
              className="custom-progress-bar offline"
              style={{ width: `${offlinePercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryCards;
