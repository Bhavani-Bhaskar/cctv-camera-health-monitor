import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { cameraAPI } from '../api/api';
import { getSocket } from '../services/socket';

const AppNavbar = () => {
  const location = useLocation();
  const [zones, setZones] = useState([]);
  const [connected, setConnected] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchZones = async () => {
    try {
      const res = await cameraAPI.getZoneSummary();
      setZones(res.data.data.zones || []);
    } catch {
      // silently fail navbar zones
    }
  };

  useEffect(() => {
    fetchZones();

    const socket = getSocket();

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    if (socket.connected) setConnected(true);

    const handleStatusChange = () => {
      fetchZones();
    };

    socket.on('dashboardUpdate', (data) => {
      if (data && Array.isArray(data)) {
        setZones(data);
      }
    });

    socket.on('statusChange', handleStatusChange);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('dashboardUpdate');
      socket.off('statusChange', handleStatusChange);
    };
  }, []);

  const isActive = (path) => location.pathname === path;
  const isZoneActive = (zone) =>
    location.pathname === `/zone/${encodeURIComponent(zone)}`;

  return (
    <Navbar
      expand="lg"
      className="app-navbar"
      expanded={expanded}
      onToggle={setExpanded}
    >
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className="navbar-brand-text me-4" onClick={() => setExpanded(false)}>
          <span>CCTV</span> Monitor
        </Navbar.Brand>

        <div className="d-flex align-items-center gap-2 d-lg-none">
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span className={`connection-dot ${connected ? 'connected' : 'disconnected'}`} />
          </span>
          <Navbar.Toggle
            aria-controls="nav-collapse"
            style={{ borderColor: 'var(--border-color)', padding: '4px 8px' }}
          />
        </div>

        <Navbar.Collapse id="nav-collapse">
          <Nav className="me-auto d-flex flex-row flex-wrap gap-1 mt-2 mt-lg-0">
            <Nav.Link
              as={Link}
              to="/"
              className={`nav-link-custom ${isActive('/') ? 'active' : ''}`}
              onClick={() => setExpanded(false)}
            >
              Dashboard
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/cameras"
              className={`nav-link-custom ${isActive('/cameras') ? 'active' : ''}`}
              onClick={() => setExpanded(false)}
            >
              Cameras
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/downtime"
              className={`nav-link-custom ${isActive('/downtime') ? 'active' : ''}`}
              onClick={() => setExpanded(false)}
            >
              Downtime
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/reports"
              className={`nav-link-custom ${isActive('/reports') ? 'active' : ''}`}
              onClick={() => setExpanded(false)}
            >
              Reports
            </Nav.Link>

            <div
              style={{
                width: '1px',
                background: 'var(--border-color)',
                margin: '4px 6px',
                display: window.innerWidth >= 992 ? 'block' : 'none',
              }}
            />

            {zones.map((zone) => (
              <Nav.Link
                key={zone._id}
                as={Link}
                to={`/zone/${encodeURIComponent(zone._id)}`}
                className={`nav-link-custom ${isZoneActive(zone._id) ? 'active' : ''}`}
                onClick={() => setExpanded(false)}
                title={`${zone._id}: ${zone.online} online, ${zone.offline} offline`}
              >
                {zone._id}
                {zone.offline > 0 && (
                  <span className="zone-badge-offline">{zone.offline}</span>
                )}
              </Nav.Link>
            ))}
          </Nav>

          <div className="d-flex align-items-center gap-2 d-none d-lg-flex">
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <span className={`connection-dot ${connected ? 'connected' : 'disconnected'}`} />
              {connected ? 'Live' : 'Reconnecting...'}
            </span>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
