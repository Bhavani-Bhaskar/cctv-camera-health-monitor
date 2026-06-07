import React from 'react';
import { toast } from 'react-toastify';

export const showOfflineAlert = (alertData) => {
  toast.error(
    <div className="offline-toast-body">
      <div className="offline-toast-cam">📷 {alertData.name}</div>
      <div className="offline-toast-zone">
        {alertData.zone} &bull; {alertData.area}
      </div>
      <div style={{ fontSize: '0.78rem', marginTop: '3px', color: '#8b949e' }}>
        IP: {alertData.ipAddress} &bull; Went offline
      </div>
    </div>,
    {
      autoClose: 8000,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: false,
    }
  );
};

const OfflineAlertToast = () => null;

export default OfflineAlertToast;
