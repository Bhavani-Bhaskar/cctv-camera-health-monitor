const express = require('express');
const router = express.Router();
const { getDowntimeHistory } = require('../controllers/downtimeController');

router.get('/', getDowntimeHistory);

module.exports = router;
