const logger = require('../utils/logger');

let io = null;

const initSocket = (socketIo) => {
  io = socketIo;

  io.on('connection', (socket) => {
    logger.debug(`Socket client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      logger.debug(`Socket client disconnected: ${socket.id}`);
    });
  });

  logger.info('Socket.IO initialized');
};

const emitStatusChange = (cameraData) => {
  if (!io) return;
  io.emit('statusChange', cameraData);
};

const emitCameraOfflineAlert = (alertData) => {
  if (!io) return;
  io.emit('cameraOfflineAlert', alertData);
};

const emitZoneSummaryUpdate = (summary) => {
  if (!io) return;
  io.emit('zoneSummaryUpdate', summary);
};

const emitDashboardUpdate = (data) => {
  if (!io) return;
  io.emit('dashboardUpdate', data);
};

module.exports = {
  initSocket,
  emitStatusChange,
  emitCameraOfflineAlert,
  emitZoneSummaryUpdate,
  emitDashboardUpdate,
};
