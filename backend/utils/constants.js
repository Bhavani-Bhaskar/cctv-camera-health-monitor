const CAMERA_STATUS = {
  ONLINE: 'Online',
  OFFLINE: 'Offline',
};

const PING_INTERVAL_MS = 10000;
const PING_TIMEOUT_SEC = 3;
const PING_BATCH_SIZE = 50;
const PING_BATCH_DELAY_MS = 200;

const ZONES = [
  'Zone A',
  'Zone B',
  'Zone C',
  'Zone D',
  'Zone E',
  'Zone F',
  'Zone G',
  'Zone H',
  'Zone I',
  'Zone J',
  'Zone K',
];

const AREAS = [
  'Main Entrance',
  'Parking Lot',
  'Lobby',
  'Server Room',
  'Cafeteria',
  'Corridor',
  'Reception',
  'Conference Room',
  'Storage',
  'Rooftop',
  'Basement',
  'Emergency Exit',
  'Loading Dock',
  'Stairwell',
  'Elevator Bay',
];

module.exports = {
  CAMERA_STATUS,
  PING_INTERVAL_MS,
  PING_TIMEOUT_SEC,
  PING_BATCH_SIZE,
  PING_BATCH_DELAY_MS,
  ZONES,
  AREAS,
};
