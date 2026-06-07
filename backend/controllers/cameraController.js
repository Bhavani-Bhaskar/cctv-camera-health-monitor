const Camera = require('../models/Camera');
const asyncHandler = require('../middleware/asyncHandler');
const { importCamerasFromExcel } = require('../services/excelImportService');
const { CAMERA_STATUS } = require('../utils/constants');
const fs = require('fs');
const path = require('path');

const getAllCameras = asyncHandler(async (req, res) => {
  const { zone, status, search } = req.query;
  const query = {};

  if (zone && zone !== 'all') query.zone = zone;
  if (status && status !== 'all') query.status = status;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { ipAddress: { $regex: search, $options: 'i' } },
      { area: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ];
  }

  const cameras = await Camera.find(query).sort({ zone: 1, name: 1 }).lean();

  res.json({ success: true, count: cameras.length, data: cameras });
});

const getCamerasByZone = asyncHandler(async (req, res) => {
  const { zone } = req.params;
  const cameras = await Camera.find({ zone }).sort({ name: 1 }).lean();
  res.json({ success: true, count: cameras.length, data: cameras });
});

const getZoneSummary = asyncHandler(async (req, res) => {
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

  const zones = await Camera.aggregate(pipeline);

  const totals = zones.reduce(
    (acc, z) => {
      acc.total += z.total;
      acc.online += z.online;
      acc.offline += z.offline;
      return acc;
    },
    { total: 0, online: 0, offline: 0 }
  );

  res.json({
    success: true,
    data: { zones, totals },
  });
});

const createCamera = asyncHandler(async (req, res) => {
  const { name, zone, area, ipAddress, location } = req.body;

  const existing = await Camera.findOne({ ipAddress });
  if (existing) {
    res.status(400);
    throw new Error(`Camera with IP address ${ipAddress} already exists.`);
  }

  const camera = await Camera.create({ name, zone, area, ipAddress, location });

  res.status(201).json({ success: true, data: camera });
});

const updateCamera = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, zone, area, ipAddress, location } = req.body;

  if (ipAddress) {
    const existing = await Camera.findOne({ ipAddress, _id: { $ne: id } });
    if (existing) {
      res.status(400);
      throw new Error(`Another camera with IP address ${ipAddress} already exists.`);
    }
  }

  const camera = await Camera.findByIdAndUpdate(
    id,
    { name, zone, area, ipAddress, location },
    { new: true, runValidators: true }
  );

  if (!camera) {
    res.status(404);
    throw new Error('Camera not found.');
  }

  res.json({ success: true, data: camera });
});

const deleteCamera = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const camera = await Camera.findByIdAndDelete(id);

  if (!camera) {
    res.status(404);
    throw new Error('Camera not found.');
  }

  res.json({ success: true, message: 'Camera deleted successfully.', data: { id } });
});

const importCameras = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded. Please upload an Excel (.xlsx) file.');
  }

  const filePath = req.file.path;

  try {
    const result = await importCamerasFromExcel(filePath);
    res.json({ success: true, ...result });
  } finally {
    fs.unlink(filePath, (err) => {
      if (err) console.error('Failed to delete temp upload:', err.message);
    });
  }
});

module.exports = {
  getAllCameras,
  getCamerasByZone,
  getZoneSummary,
  createCamera,
  updateCamera,
  deleteCamera,
  importCameras,
};
