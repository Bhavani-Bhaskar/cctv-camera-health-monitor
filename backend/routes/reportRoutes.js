const express = require('express');
const router = express.Router();
const { downloadExcelReport, downloadPDFReport } = require('../controllers/reportController');

router.get('/excel', downloadExcelReport);
router.get('/pdf', downloadPDFReport);

module.exports = router;
