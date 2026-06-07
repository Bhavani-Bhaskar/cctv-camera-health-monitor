import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { cameraAPI } from '../api/api';
import CameraTable from '../components/CameraTable';
import Loader from '../components/Loader';

const ZONES = [
  'Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E',
  'Zone F', 'Zone G', 'Zone H', 'Zone I', 'Zone J', 'Zone K',
];

const emptyForm = { name: '', zone: '', area: '', ipAddress: '', location: '' };

const CameraManagement = () => {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editCamera, setEditCamera] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importing, setImporting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterZone, setFilterZone] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(1);
  const fileInputRef = useRef(null);
  const PAGE_SIZE = 25;

  const fetchCameras = useCallback(async () => {
    try {
      const res = await cameraAPI.getAll({ zone: filterZone, status: filterStatus, search });
      setCameras(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterZone, filterStatus, search]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(fetchCameras, 300);
    return () => clearTimeout(timer);
  }, [fetchCameras]);

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Camera name is required';
    if (!form.zone) errors.zone = 'Zone is required';
    if (!form.area.trim()) errors.area = 'Area is required';
    if (!form.ipAddress.trim()) errors.ipAddress = 'IP address is required';
    else if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(form.ipAddress.trim()))
      errors.ipAddress = 'Invalid IP address format';
    if (!form.location.trim()) errors.location = 'Location is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenAdd = () => {
    setEditCamera(null);
    setForm(emptyForm);
    setFormErrors({});
    setShowModal(true);
  };

  const handleOpenEdit = (cam) => {
    setEditCamera(cam);
    setForm({
      name: cam.name,
      zone: cam.zone,
      area: cam.area,
      ipAddress: cam.ipAddress,
      location: cam.location,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      if (editCamera) {
        await cameraAPI.update(editCamera._id, form);
        toast.success('Camera updated successfully');
      } else {
        await cameraAPI.create(form);
        toast.success('Camera added successfully');
      }
      setShowModal(false);
      fetchCameras();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await cameraAPI.delete(deleteTarget._id);
      toast.success(`Camera "${deleteTarget.name}" deleted`);
      setShowDeleteModal(false);
      fetchCameras();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    try {
      const res = await cameraAPI.import(file);
      setImportResult(res.data);
      if (res.data.success > 0) {
        toast.success(`${res.data.success} cameras imported successfully`);
        fetchCameras();
      } else {
        toast.warn('No new cameras imported');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const paginatedCameras = cameras.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(cameras.length / PAGE_SIZE);

  const fieldInput = (field, label, type = 'text', placeholder = '') => (
    <div className="mb-3">
      <label className="custom-label">{label}</label>
      {field === 'zone' ? (
        <select
          className={`form-select custom-input ${formErrors.zone ? 'is-invalid' : ''}`}
          value={form.zone}
          onChange={(e) => setForm({ ...form, zone: e.target.value })}
        >
          <option value="">Select Zone</option>
          {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
      ) : (
        <input
          type={type}
          className={`form-control custom-input ${formErrors[field] ? 'is-invalid' : ''}`}
          value={form[field]}
          placeholder={placeholder}
          onChange={(e) => setForm({ ...form, [field]: e.target.value })}
        />
      )}
      {formErrors[field] && (
        <div className="invalid-feedback">{formErrors[field]}</div>
      )}
    </div>
  );

  if (loading && cameras.length === 0) return <Loader text="Loading cameras..." />;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <h1 className="page-title">Camera Management</h1>
            <p className="page-subtitle">{cameras.length} cameras total</p>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <button className="btn btn-custom-primary" onClick={handleOpenAdd}>
              + Add Camera
            </button>
            <label
              className="btn btn-outline-custom"
              style={{ cursor: importing ? 'not-allowed' : 'pointer' }}
            >
              {importing ? 'Importing...' : '📥 Import Excel'}
              <input
                type="file"
                accept=".xlsx,.xls"
                className="d-none"
                ref={fileInputRef}
                onChange={handleImport}
                disabled={importing}
              />
            </label>
          </div>
        </div>
      </div>

      {importResult && (
        <div className="import-result mb-3">
          <strong>Import Result:</strong> {importResult.message}
          {importResult.duplicatesSkipped > 0 && (
            <span style={{ color: 'var(--text-muted)', marginLeft: '8px' }}>
              ({importResult.duplicatesSkipped} duplicates skipped)
            </span>
          )}
          {importResult.validationErrors > 0 && (
            <span style={{ color: 'var(--offline-color)', marginLeft: '8px' }}>
              ({importResult.validationErrors} validation errors)
            </span>
          )}
        </div>
      )}

      <div className="filter-row mb-3">
        <div className="row g-2">
          <div className="col-12 col-md-5">
            <input
              className="form-control custom-input"
              placeholder="Search by name, IP, area, location..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select custom-input"
              value={filterZone}
              onChange={(e) => { setFilterZone(e.target.value); setPage(1); }}
            >
              <option value="all">All Zones</option>
              {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select custom-input"
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            >
              <option value="all">All Status</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
        </div>
      </div>

      <CameraTable
        cameras={paginatedCameras}
        onEdit={handleOpenEdit}
        onDelete={(cam) => { setDeleteTarget(cam); setShowDeleteModal(true); }}
        showActions
      />

      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-3">
          <nav>
            <ul className="pagination custom-pagination mb-0">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(page - 1)}>‹</button>
              </li>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const p = totalPages <= 7 ? i + 1 : page <= 4 ? i + 1 : page >= totalPages - 3 ? totalPages - 6 + i : page - 3 + i;
                return (
                  <li key={p} className={`page-item ${page === p ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(p)}>{p}</button>
                  </li>
                );
              })}
              <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(page + 1)}>›</button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered className="custom-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editCamera ? 'Edit Camera' : 'Add Camera'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {fieldInput('name', 'Camera Name *', 'text', 'e.g. CAM-ZoneA-001')}
          {fieldInput('zone', 'Zone *')}
          {fieldInput('area', 'Area *', 'text', 'e.g. Main Entrance')}
          {fieldInput('ipAddress', 'IP Address *', 'text', 'e.g. 192.168.1.100')}
          {fieldInput('location', 'Location *', 'text', 'e.g. Zone A > Main Entrance > Unit 1')}
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-outline-custom" onClick={() => setShowModal(false)} disabled={saving}>
            Cancel
          </button>
          <button className="btn btn-custom-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : editCamera ? 'Update Camera' : 'Add Camera'}
          </button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered className="custom-modal" size="sm">
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p style={{ fontSize: '0.9rem' }}>
            Are you sure you want to delete camera{' '}
            <strong style={{ color: 'var(--offline-color)' }}>{deleteTarget?.name}</strong>?
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            IP: {deleteTarget?.ipAddress} — This action cannot be undone.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-outline-custom" onClick={() => setShowDeleteModal(false)} disabled={deleting}>
            Cancel
          </button>
          <button className="btn btn-custom-danger" onClick={handleDeleteConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CameraManagement;
