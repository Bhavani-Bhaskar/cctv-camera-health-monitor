const ExcelJS = require('exceljs');
const Camera = require('../models/Camera');
const logger = require('../utils/logger');

const REQUIRED_COLUMNS = ['Camera Name', 'Zone', 'Area', 'IP Address', 'Location'];

const isValidIP = (ip) => /^(\d{1,3}\.){3}\d{1,3}$/.test(ip);

const importCamerasFromExcel = async (filePath) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error('No worksheet found in the uploaded Excel file.');
  }

  const headerRow = worksheet.getRow(1);
  const headers = [];
  headerRow.eachCell((cell) => {
    headers.push(cell.value ? cell.value.toString().trim() : '');
  });

  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) {
      throw new Error(`Missing required column: "${col}". Expected columns: ${REQUIRED_COLUMNS.join(', ')}`);
    }
  }

  const colIndex = {};
  headers.forEach((h, i) => {
    colIndex[h] = i + 1;
  });

  const toImport = [];
  const skipped = [];
  const errors = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;

    const name = row.getCell(colIndex['Camera Name']).value?.toString().trim();
    const zone = row.getCell(colIndex['Zone']).value?.toString().trim();
    const area = row.getCell(colIndex['Area']).value?.toString().trim();
    const ipAddress = row.getCell(colIndex['IP Address']).value?.toString().trim();
    const location = row.getCell(colIndex['Location']).value?.toString().trim();

    if (!name && !zone && !area && !ipAddress && !location) return;

    const rowErrors = [];

    if (!name) rowErrors.push('Camera Name is required');
    if (!zone) rowErrors.push('Zone is required');
    if (!area) rowErrors.push('Area is required');
    if (!ipAddress) rowErrors.push('IP Address is required');
    else if (!isValidIP(ipAddress)) rowErrors.push(`Invalid IP address: ${ipAddress}`);
    if (!location) rowErrors.push('Location is required');

    if (rowErrors.length > 0) {
      errors.push({ row: rowNumber, errors: rowErrors, data: { name, zone, area, ipAddress, location } });
      return;
    }

    toImport.push({ name, zone, area, ipAddress, location });
  });

  if (toImport.length === 0) {
    return {
      success: 0,
      skipped: skipped.length,
      errors: errors.length,
      errorDetails: errors,
      message: 'No valid records found to import.',
    };
  }

  const existingIPs = await Camera.find(
    { ipAddress: { $in: toImport.map((c) => c.ipAddress) } },
    { ipAddress: 1 }
  ).lean();

  const existingIPSet = new Set(existingIPs.map((c) => c.ipAddress));

  const newCameras = [];
  const duplicates = [];

  for (const cam of toImport) {
    if (existingIPSet.has(cam.ipAddress)) {
      duplicates.push(cam.ipAddress);
    } else {
      newCameras.push(cam);
    }
  }

  let insertedCount = 0;
  const insertErrors = [];

  if (newCameras.length > 0) {
    const CHUNK_SIZE = 50;
    for (let i = 0; i < newCameras.length; i += CHUNK_SIZE) {
      const chunk = newCameras.slice(i, i + CHUNK_SIZE);
      try {
        const result = await Camera.insertMany(chunk, { ordered: false });
        insertedCount += result.length;
      } catch (err) {
        if (err.writeErrors) {
          insertedCount += chunk.length - err.writeErrors.length;
          err.writeErrors.forEach((we) => {
            insertErrors.push(`Row insert failed: ${we.errmsg}`);
          });
        } else {
          throw err;
        }
      }
    }
  }

  logger.info(`Excel import: ${insertedCount} inserted, ${duplicates.length} duplicates skipped, ${errors.length} validation errors`);

  return {
    success: insertedCount,
    duplicatesSkipped: duplicates.length,
    duplicateIPs: duplicates,
    validationErrors: errors.length,
    validationErrorDetails: errors,
    insertErrors,
    total: toImport.length,
    message: `Import complete: ${insertedCount} cameras added, ${duplicates.length} duplicates skipped, ${errors.length} rows had validation errors.`,
  };
};

module.exports = { importCamerasFromExcel };
