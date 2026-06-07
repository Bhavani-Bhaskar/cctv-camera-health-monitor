const ping = require('ping');
const { PING_TIMEOUT_SEC } = require('./constants');

const pingCamera = async (ipAddress) => {
  try {
    const result = await ping.promise.probe(ipAddress, {
      timeout: PING_TIMEOUT_SEC,
      extra: ['-c', '1'],
    });
    return result.alive;
  } catch (error) {
    return false;
  }
};

module.exports = { pingCamera };
