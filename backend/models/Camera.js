const mongoose = require('mongoose');
const { CAMERA_STATUS } = require('../utils/constants');

const cameraSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Camera name is required'],
      trim: true,
    },
    zone: {
      type: String,
      required: [true, 'Zone is required'],
      trim: true,
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      trim: true,
    },
    ipAddress: {
      type: String,
      required: [true, 'IP address is required'],
      unique: true,
      trim: true,
      match: [
        /^(\d{1,3}\.){3}\d{1,3}$/,
        'Please enter a valid IP address',
      ],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: [CAMERA_STATUS.ONLINE, CAMERA_STATUS.OFFLINE],
      default: CAMERA_STATUS.OFFLINE,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    alertSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

cameraSchema.index({ zone: 1 });
cameraSchema.index({ status: 1 });
cameraSchema.index({ ipAddress: 1 }, { unique: true });
cameraSchema.index({ zone: 1, status: 1 });

module.exports = mongoose.model('Camera', cameraSchema);
