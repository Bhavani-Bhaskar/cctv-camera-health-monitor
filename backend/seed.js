require('dotenv').config();
const mongoose = require('mongoose');
const Camera = require('./models/Camera');
const connectDB = require('./config/db');

const ZONES = [
  'Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E',
  'Zone F', 'Zone G', 'Zone H', 'Zone I', 'Zone J', 'Zone K',
];

const AREAS = [
  'Main Entrance', 'Parking Lot', 'Lobby', 'Server Room', 'Cafeteria',
  'Corridor', 'Reception', 'Conference Room', 'Storage', 'Rooftop',
  'Basement', 'Emergency Exit', 'Loading Dock', 'Stairwell', 'Elevator Bay',
  'Security Cabin', 'Perimeter North', 'Perimeter South', 'Perimeter East', 'Perimeter West',
];

const generateCameras = () => {
  const cameras = [];
  let ipCounter = 1;

  ZONES.forEach((zone, zIdx) => {
    const cameraCount = zone === 'Zone A' || zone === 'Zone B' ? 40 : 24;
    const baseOctet = 10 + zIdx;

    for (let i = 1; i <= cameraCount; i++) {
      const area = AREAS[(i - 1) % AREAS.length];
      const camNum = String(i).padStart(3, '0');
      const ip = `192.168.${baseOctet}.${(i % 254) + 1}`;

      cameras.push({
        name: `CAM-${zone.replace(' ', '')}-${camNum}`,
        zone,
        area,
        ipAddress: ip,
        location: `${zone} > ${area} > Unit ${i}`,
        status: 'Offline',
        lastUpdated: new Date(),
        alertSent: false,
      });
    }
  });

  return cameras;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    const existingCount = await Camera.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} cameras. Dropping and re-seeding...`);
      await Camera.deleteMany({});
    }

    const cameras = generateCameras();
    console.log(`Seeding ${cameras.length} cameras...`);

    const BATCH_SIZE = 50;
    let inserted = 0;

    for (let i = 0; i < cameras.length; i += BATCH_SIZE) {
      const batch = cameras.slice(i, i + BATCH_SIZE);
      await Camera.insertMany(batch, { ordered: false });
      inserted += batch.length;
      console.log(`Inserted ${inserted}/${cameras.length} cameras...`);
    }

    console.log(`\nSeed complete! ${inserted} cameras inserted across ${ZONES.length} zones.\n`);

    const summary = await Camera.aggregate([
      { $group: { _id: '$zone', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    console.log('Zone breakdown:');
    summary.forEach((z) => console.log(`  ${z._id}: ${z.count} cameras`));
    console.log(`\nTotal: ${inserted} cameras`);

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
