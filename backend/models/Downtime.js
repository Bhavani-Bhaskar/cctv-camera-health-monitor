const mongoose = require('mongoose');

const downtimeSchema = new mongoose.Schema(
  {
    cameraId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Camera',
      required: true,
    },
    cameraName: {
      type: String,
      required: true,
    },
    zone: {
      type: String,
      required: true,
    },
    area: {
      type: String,
      required: true,
    },
    ipAddress: {
      type: String,
      required: true,
    },
    downTime: {
      type: Date,
      required: true,
    },
    upTime: {
      type: Date,
      default: null,
    },
    durationMinutes: {
      type: Number,
      default: null,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

downtimeSchema.index({ zone: 1 });
downtimeSchema.index({ downTime: -1 });
downtimeSchema.index({ resolved: 1 });
downtimeSchema.index({ cameraId: 1, resolved: 1 });
downtimeSchema.index({ downTime: -1, zone: 1 });

module.exports = mongoose.model('Downtime', downtimeSchema);
