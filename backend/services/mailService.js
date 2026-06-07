const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
    });
  }
  return transporter;
};

const sendOfflineAlert = async (camera) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.ADMIN_EMAIL) {
    logger.warn('Email credentials not configured. Skipping alert email.');
    return false;
  }

  const offlineTime = new Date(camera.lastUpdated).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const htmlBody = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; padding: 20px; }
        .container { background: #fff; border-radius: 8px; padding: 30px; max-width: 600px; margin: auto; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: #dc3545; color: white; padding: 15px 20px; border-radius: 6px 6px 0 0; text-align: center; }
        .header h2 { margin: 0; font-size: 22px; }
        .body { padding: 20px 0; }
        .field { display: flex; padding: 8px 0; border-bottom: 1px solid #eee; }
        .label { font-weight: bold; color: #555; width: 160px; flex-shrink: 0; }
        .value { color: #222; }
        .footer { margin-top: 20px; font-size: 12px; color: #999; text-align: center; }
        .badge { display: inline-block; background: #dc3545; color: white; padding: 3px 10px; border-radius: 12px; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>🔴 CCTV Camera Offline Alert</h2>
        </div>
        <div class="body">
          <p>A CCTV camera has gone <strong>offline</strong>. Please investigate immediately.</p>
          <div class="field"><span class="label">Camera Name:</span><span class="value">${camera.name}</span></div>
          <div class="field"><span class="label">Zone:</span><span class="value">${camera.zone}</span></div>
          <div class="field"><span class="label">Area:</span><span class="value">${camera.area}</span></div>
          <div class="field"><span class="label">IP Address:</span><span class="value">${camera.ipAddress}</span></div>
          <div class="field"><span class="label">Location:</span><span class="value">${camera.location}</span></div>
          <div class="field"><span class="label">Status:</span><span class="value"><span class="badge">OFFLINE</span></span></div>
          <div class="field"><span class="label">Offline Since:</span><span class="value">${offlineTime}</span></div>
        </div>
        <div class="footer">
          <p>This is an automated alert from CCTV Health Monitoring Dashboard.</p>
          <p>Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    await getTransporter().sendMail({
      from: `"CCTV Monitor" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `[ALERT] Camera Offline: ${camera.name} - ${camera.zone}`,
      html: htmlBody,
    });
    logger.info(`Offline alert email sent for camera: ${camera.name} (${camera.ipAddress})`);
    return true;
  } catch (error) {
    logger.error(`Failed to send email alert for ${camera.name}: ${error.message}`);
    return false;
  }
};

module.exports = { sendOfflineAlert };
