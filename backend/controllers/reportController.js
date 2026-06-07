const asyncHandler = require('../middleware/asyncHandler');
const { generateExcelReport, generatePDFReport } = require('../services/reportService');
const moment = require('moment');

const downloadExcelReport = asyncHandler(async (req, res) => {
  const { from, to, zone } = req.query;

  const buffer = await generateExcelReport({ from, to, zone });

  const filename = `cctv_downtime_report_${moment().format('YYYYMMDD_HHmmss')}.xlsx`;

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);

  res.end(buffer);
});

const downloadPDFReport = asyncHandler(async (req, res) => {
  const { from, to, zone } = req.query;

  const buffer = await generatePDFReport({ from, to, zone });

  const filename = `cctv_downtime_report_${moment().format('YYYYMMDD_HHmmss')}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);

  res.end(buffer);
});

module.exports = { downloadExcelReport, downloadPDFReport };
