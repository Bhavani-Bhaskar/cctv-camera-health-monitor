const Camera = require('../models/Camera');
const Downtime = require('../models/Downtime');
const { pingCamera } = require('../utils/pingCamera');
const { sendOfflineAlert } = require('./mailService');
const socketService = require('./socketService');
const logger = require('../utils/logger');
const {
  CAMERA_STATUS,
  PING_INTERVAL_MS,
  PING_BATCH_SIZE,
  PING_BATCH_DELAY_MS,
} = require('../utils/constants');

let monitoringActive = false;
let monitorTimeout = null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const processBatch = async (cameras) => {
  const results = await Promise.allSettled(
    cameras.map(async (camera) => {
      const isAlive = await pingCamera(camera.ipAddress);
      return { camera, isAlive };
    })
  );

  for (const result of results) {
    if (result.status !== 'fulfilled') continue;
    const { camera, isAlive } = result.value;
    await handleCameraStatusChange(camera, isAlive);
  }
};

const handleCameraStatusChange = async (camera, isAlive) => {
  const newStatus = isAlive ? CAMERA_STATUS.ONLINE : CAMERA_STATUS.OFFLINE;

  if (camera.status === newStatus) return;

  const previousStatus = camera.status;
  const now = new Date();

  try {
    const updatedCamera = await Camera.findByIdAndUpdate(
      camera._id,
      {
        status: newStatus,
        lastUpdated: now,
        alertSent: newStatus === CAMERA_STATUS.OFFLINE ? camera.alertSent : false,
      },
      { new: true }
    );

    if (!updatedCamera) return;

    socketService.emitStatusChange({
      _id: updatedCamera._id,
      name: updatedCamera.name,
      zone: updatedCamera.zone,
      area: updatedCamera.area,
      ipAddress: updatedCamera.ipAddress,
      status: updatedCamera.status,
      lastUpdated: updatedCamera.lastUpdated,
    });

    if (newStatus === CAMERA_STATUS.OFFLINE && previousStatus === CAMERA_STATUS.ONLINE) {
      await handleCameraWentOffline(updatedCamera, now);
    } else if (newStatus === CAMERA_STATUS.ONLINE && previousStatus === CAMERA_STATUS.OFFLINE) {
      await handleCameraWentOnline(updatedCamera, now);
    }

    logger.debug(`Camera ${camera.name} (${camera.ipAddress}): ${previousStatus} -> ${newStatus}`);
  } catch (error) {
    logger.error(`Error updating camera ${camera.name}: ${error.message}`);
  }
};

const handleCameraWentOffline = async (camera, now) => {
  try {
    await Downtime.create({
      cameraId: camera._id,
      cameraName: camera.name,
      zone: camera.zone,
      area: camera.area,
      ipAddress: camera.ipAddress,
      downTime: now,
      resolved: false,
    });

    socketService.emitCameraOfflineAlert({
      name: camera.name,
      zone: camera.zone,
      area: camera.area,
      ipAddress: camera.ipAddress,
      location: camera.location,
      downTime: now,
    });

    if (!camera.alertSent) {
      const emailSent = await sendOfflineAlert({ ...camera.toObject(), lastUpdated: now });
      if (emailSent) {
        await Camera.findByIdAndUpdate(camera._id, { alertSent: true });
      }
    }
  } catch (error) {
    logger.error(`Error handling camera offline event for ${camera.name}: ${error.message}`);
  }
};

const handleCameraWentOnline = async (camera, now) => {
  try {
    const openDowntime = await Downtime.findOne({
      cameraId: camera._id,
      resolved: false,
    }).sort({ downTime: -1 });

    if (openDowntime) {
      const durationMs = now - openDowntime.downTime;
      const durationMinutes = Math.round(durationMs / 60000);

      await Downtime.findByIdAndUpdate(openDowntime._id, {
        upTime: now,
        durationMinutes,
        resolved: true,
      });
    }

    await Camera.findByIdAndUpdate(camera._id, { alertSent: false });
  } catch (error) {
    logger.error(`Error handling camera online event for ${camera.name}: ${error.message}`);
  }
};

const runMonitoringCycle = async () => {
  if (!monitoringActive) return;

  try {
    const cameras = await Camera.find({}).lean();

    if (cameras.length === 0) {
      logger.debug('No cameras found to monitor.');
    } else {
      for (let i = 0; i < cameras.length; i += PING_BATCH_SIZE) {
        if (!monitoringActive) break;
        const batch = cameras.slice(i, i + PING_BATCH_SIZE);
        await processBatch(batch);
        if (i + PING_BATCH_SIZE < cameras.length) {
          await sleep(PING_BATCH_DELAY_MS);
        }
      }

      const summary = await getZoneSummary();
      socketService.emitDashboardUpdate(summary);
    }
  } catch (error) {
    logger.error(`Monitoring cycle error: ${error.message}`);
  } finally {
    if (monitoringActive) {
      monitorTimeout = setTimeout(runMonitoringCycle, PING_INTERVAL_MS);
    }
  }
};

const getZoneSummary = async () => {
  const pipeline = [
    {
      $group: {
        _id: '$zone',
        total: { $sum: 1 },
        online: {
          $sum: { $cond: [{ $eq: ['$status', CAMERA_STATUS.ONLINE] }, 1, 0] },
        },
        offline: {
          $sum: { $cond: [{ $eq: ['$status', CAMERA_STATUS.OFFLINE] }, 1, 0] },
        },
      },
    },
    { $sort: { _id: 1 } },
  ];

  return Camera.aggregate(pipeline);
};

const startMonitoring = () => {
  if (monitoringActive) {
    logger.warn('Monitoring is already running.');
    return;
  }
  monitoringActive = true;
  logger.info('CCTV monitoring service started.');
  runMonitoringCycle();
};

const stopMonitoring = () => {
  monitoringActive = false;
  if (monitorTimeout) {
    clearTimeout(monitorTimeout);
    monitorTimeout = null;
  }
  logger.info('CCTV monitoring service stopped.');
};

module.exports = { startMonitoring, stopMonitoring, getZoneSummary };
