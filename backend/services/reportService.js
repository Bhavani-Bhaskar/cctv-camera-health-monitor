const ExcelJS = require('exceljs');
const htmlPdf = require('html-pdf-node');
const Downtime = require('../models/Downtime');
const moment = require('moment');
const logger = require('../utils/logger');

const buildQuery = ({ from, to, zone }) => {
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

  return query;
};

const formatDuration = (minutes) => {
  if (minutes === null || minutes === undefined) return 'Ongoing';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const generateExcelReport = async ({ from, to, zone }) => {
  const query = buildQuery({ from, to, zone });
  const records = await Downtime.find(query).sort({ downTime: -1 }).lean();

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CCTV Monitor';
  workbook.created = new Date();

  const ws = workbook.addWorksheet('Downtime Report', {
    pageSetup: { paperSize: 9, orientation: 'landscape' },
  });

  ws.columns = [
    { header: 'S.No', key: 'sno', width: 8 },
    { header: 'Camera Name', key: 'cameraName', width: 25 },
    { header: 'Zone', key: 'zone', width: 15 },
    { header: 'Area', key: 'area', width: 20 },
    { header: 'IP Address', key: 'ipAddress', width: 18 },
    { header: 'Down Time', key: 'downTime', width: 22 },
    { header: 'Up Time', key: 'upTime', width: 22 },
    { header: 'Duration', key: 'duration', width: 15 },
    { header: 'Status', key: 'status', width: 12 },
  ];

  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1A3A5C' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 30;

  records.forEach((rec, idx) => {
    const row = ws.addRow({
      sno: idx + 1,
      cameraName: rec.cameraName,
      zone: rec.zone,
      area: rec.area,
      ipAddress: rec.ipAddress,
      downTime: moment(rec.downTime).format('DD-MMM-YYYY HH:mm:ss'),
      upTime: rec.upTime ? moment(rec.upTime).format('DD-MMM-YYYY HH:mm:ss') : 'Ongoing',
      duration: formatDuration(rec.durationMinutes),
      status: rec.resolved ? 'Resolved' : 'Ongoing',
    });

    row.alignment = { vertical: 'middle', horizontal: 'center' };
    row.height = 22;

    if (!rec.resolved) {
      row.getCell('status').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFC7CE' },
      };
      row.getCell('status').font = { color: { argb: 'FF9C0006' }, bold: true };
    }

    if (rec.durationMinutes && rec.durationMinutes > 1440) {
      row.getCell('duration').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFC7CE' },
      };
      row.getCell('duration').font = { color: { argb: 'FF9C0006' }, bold: true };
    }

    if (idx % 2 === 0) {
      row.eachCell((cell, colNumber) => {
        if (!cell.fill || !cell.fill.fgColor || cell.fill.fgColor.argb === 'FFFFFFFF') {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF5F8FA' },
          };
        }
      });
    }
  });

  ws.autoFilter = { from: 'A1', to: 'I1' };

  ws.addRow([]);
  const summaryRow = ws.addRow([`Total Records: ${records.length}`, '', '', '', '', '', '', '', '']);
  summaryRow.font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

const generatePDFReport = async ({ from, to, zone }) => {
  const query = buildQuery({ from, to, zone });
  const records = await Downtime.find(query).sort({ downTime: -1 }).lean();

  const dateRange = from && to
    ? `${moment(from).format('DD MMM YYYY')} to ${moment(to).format('DD MMM YYYY')}`
    : from
    ? `From ${moment(from).format('DD MMM YYYY')}`
    : to
    ? `Until ${moment(to).format('DD MMM YYYY')}`
    : 'All Time';

  const rows = records
    .map(
      (rec, idx) => `
      <tr class="${!rec.resolved ? 'ongoing' : ''} ${rec.durationMinutes > 1440 ? 'long-down' : ''}">
        <td>${idx + 1}</td>
        <td>${rec.cameraName}</td>
        <td>${rec.zone}</td>
        <td>${rec.area}</td>
        <td>${rec.ipAddress}</td>
        <td>${moment(rec.downTime).format('DD-MMM-YY HH:mm:ss')}</td>
        <td>${rec.upTime ? moment(rec.upTime).format('DD-MMM-YY HH:mm:ss') : '<span class="badge-ongoing">Ongoing</span>'}</td>
        <td>${formatDuration(rec.durationMinutes)}</td>
      </tr>`
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 10px; color: #333; padding: 20px; }
        .header { text-align: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #1a3a5c; }
        .header h1 { font-size: 20px; color: #1a3a5c; margin-bottom: 5px; }
        .header p { font-size: 11px; color: #666; }
        .meta { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 10px; color: #555; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background: #1a3a5c; color: white; padding: 8px 6px; text-align: center; font-size: 10px; }
        td { padding: 6px 5px; text-align: center; border-bottom: 1px solid #e0e0e0; }
        tr:nth-child(even) { background: #f5f8fa; }
        tr.ongoing td { background: #fff3f3; }
        tr.long-down td:last-child { color: #dc3545; font-weight: bold; }
        .badge-ongoing { background: #dc3545; color: white; padding: 2px 6px; border-radius: 10px; font-size: 9px; }
        .footer { margin-top: 20px; text-align: center; font-size: 9px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
        .summary { margin-top: 15px; font-size: 11px; font-weight: bold; color: #1a3a5c; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>CCTV Camera Downtime Report</h1>
        <p>Generated on ${moment().format('DD MMM YYYY, HH:mm:ss')}</p>
      </div>
      <div class="meta">
        <span><strong>Date Range:</strong> ${dateRange}</span>
        <span><strong>Zone:</strong> ${zone && zone !== 'all' ? zone : 'All Zones'}</span>
        <span><strong>Total Records:</strong> ${records.length}</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Camera Name</th>
            <th>Zone</th>
            <th>Area</th>
            <th>IP Address</th>
            <th>Down Time</th>
            <th>Up Time</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="8" style="text-align:center;padding:20px;">No records found</td></tr>'}
        </tbody>
      </table>
      <div class="summary">Total: ${records.length} records</div>
      <div class="footer">CCTV Health Monitoring Dashboard &bull; Confidential</div>
    </body>
    </html>
  `;

  const file = { content: html };
  const options = {
    format: 'A4',
    landscape: true,
    printBackground: true,
    margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' },
  };

  const pdfBuffer = await htmlPdf.generatePdf(file, options);
  return pdfBuffer;
};

module.exports = { generateExcelReport, generatePDFReport };
