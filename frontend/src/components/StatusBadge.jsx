import React from 'react';

const StatusBadge = ({ status }) => {
  const isOnline = status === 'Online';
  return (
    <span className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
      <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
      {status}
    </span>
  );
};

export default StatusBadge;
