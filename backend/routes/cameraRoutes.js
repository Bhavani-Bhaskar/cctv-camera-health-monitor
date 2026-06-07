const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getAllCameras,
  getCamerasByZone,
  getZoneSummary,
  createCamera,
  updateCamera,
  deleteCamera,
  importCameras,
} = require('../controllers/cameraController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `import_${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only .xlsx and .xls files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.get('/', getAllCameras);
router.get('/summary/zones', getZoneSummary);
router.get('/zone/:zone', getCamerasByZone);
router.post('/', createCamera);
router.put('/:id', updateCamera);
router.delete('/:id', deleteCamera);
router.post('/import', upload.single('file'), importCameras);

module.exports = router;
