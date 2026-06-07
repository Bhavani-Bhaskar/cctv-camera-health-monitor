const Downtime = require('../models/Downtime');
const asyncHandler = require('../middleware/asyncHandler');

const getDowntimeHistory = asyncHandler(async (req, res) => {
  const { from, to, zone, page = 1, limit = 20, search } = req.query;

  const query = {};

  if (from || to) {
    query.downTime = {};
    if (from) query.downTime.$gte = new Date(from);
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      query.downTime.$lte = toDate;
    }
  }

  if (zone && zone !== 'all') {
    query.zone = zone;
  }

  if (search) {
    query.$or = [
      { cameraName: { $regex: search, $options: 'i' } },
      { ipAddress: { $regex: search, $options: 'i' } },
      { zone: { $regex: search, $options: 'i' } },
      { area: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [records, total] = await Promise.all([
    Downtime.find(query).sort({ downTime: -1 }).skip(skip).limit(limitNum).lean(),
    Downtime.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: records,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

module.exports = { getDowntimeHistory };
