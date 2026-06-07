import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { reportAPI } from '../api/api';

const ZONES = [
  'Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E',
  'Zone F', 'Zone G', 'Zone H', 'Zone I', 'Zone J', 'Zone K',
];

const Reports = () => {
  const [filters, setFilters] = useState({ from: '', to: '', zone: '' });
  const [excelLoading, setExcelLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const buildParams = () => {
    const params = {};
    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;
    if (filters.zone && filters.zone !== 'all') params.zone = filters.zone;
    return params;
  };

  const handleExcel = () => {
    setExcelLoading(true);
    try {
      reportAPI.downloadExcel(buildParams());
      toast.success('Excel report downloading...');
    } catch {
      toast.error('Failed to generate Excel report');
    } finally {
      setTimeout(() => setExcelLoading(false), 2000);
    }
  };

  const handlePDF = () => {
    setPdfLoading(true);
    try {
      reportAPI.downloadPDF(buildParams());
      toast.success('PDF report downloading...');
    } catch {
      toast.error('Failed to generate PDF report');
    } finally {
      setTimeout(() => setPdfLoading(false), 3000);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <p className="page-subtitle">Generate and download downtime reports</p>
      </div>

      <div className="row">
        <div className="col-12 col-lg-6">
          <div className="stat-card mb-4">
            <div className="section-title mb-3">📋 Report Filters</div>

            <div className="mb-3">
              <label className="custom-label">From Date</label>
              <input
                type="date"
                className="form-control custom-input"
                value={filters.from}
                onChange={(e) => setFilters({ ...filters, from: e.target.value })}
              />
            </div>

            <div className="mb-3">
              <label className="custom-label">To Date</label>
              <input
                type="date"
                className="form-control custom-input"
                value={filters.to}
                onChange={(e) => setFilters({ ...filters, to: e.target.value })}
              />
            </div>

            <div className="mb-4">
              <label className="custom-label">Zone</label>
              <select
                className="form-select custom-input"
                value={filters.zone}
                onChange={(e) => setFilters({ ...filters, zone: e.target.value })}
              >
                <option value="">All Zones</option>
                {ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>

            <div className="d-flex gap-3 flex-wrap">
              <button
                className="btn btn-custom-success d-flex align-items-center gap-2"
                onClick={handleExcel}
                disabled={excelLoading}
                style={{ minWidth: '160px' }}
              >
                {excelLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" />
                    Generating...
                  </>
                ) : (
                  <>📊 Download Excel</>
                )}
              </button>

              <button
                className="btn btn-custom-danger d-flex align-items-center gap-2"
                onClick={handlePDF}
                disabled={pdfLoading}
                style={{ minWidth: '160px' }}
              >
                {pdfLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" />
                    Generating...
                  </>
                ) : (
                  <>📄 Download PDF</>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="stat-card mb-4">
            <div className="section-title mb-3">📌 Report Information</div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
              <p>The report contains the following fields:</p>
              <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)' }}>
                <li>Camera Name</li>
                <li>Zone</li>
                <li>Area</li>
                <li>IP Address</li>
                <li>Down Time</li>
                <li>Up Time</li>
                <li>Total Duration</li>
                <li>Resolution Status</li>
              </ul>

              <div
                style={{
                  marginTop: '1rem',
                  padding: '0.75rem',
                  background: 'var(--bg-secondary)',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)',
                }}
              >
                <p style={{ marginBottom: '0.5rem', color: 'var(--text-primary)', fontWeight: '500' }}>
                  Selected Filters:
                </p>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>From: </span>
                  <span>{filters.from || 'All time'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>To: </span>
                  <span>{filters.to || 'All time'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Zone: </span>
                  <span>{filters.zone || 'All zones'}</span>
                </div>
              </div>

              <div
                style={{
                  marginTop: '1rem',
                  padding: '0.75rem',
                  background: 'rgba(31, 111, 235, 0.08)',
                  borderRadius: '6px',
                  border: '1px solid rgba(31, 111, 235, 0.2)',
                  color: 'var(--accent-blue)',
                  fontSize: '0.8rem',
                }}
              >
                💡 Records with downtime exceeding 24 hours are highlighted in red in the Excel report.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
