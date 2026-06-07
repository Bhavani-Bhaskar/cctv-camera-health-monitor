# CCTV Camera Health Monitoring Dashboard

A production-grade full-stack application for real-time monitoring of 300+ CCTV cameras across an organization's intranet network.

## Features

- **Real-time monitoring** via ICMP ping every 10 seconds
- **300+ cameras** across 11+ zones with live status updates
- **Socket.IO** live UI updates — no manual refresh needed
- **Email alerts** on camera offline events (once per outage)
- **Downtime history** with date/zone filtering, pagination, and 24h highlights
- **Excel & PDF reports** with configurable date/zone filters
- **Camera CRUD** — add, edit, delete, bulk import via Excel
- **Dark industrial Bootstrap 5** admin UI

---

## Tech Stack

| Layer     | Technology                                    |
|-----------|-----------------------------------------------|
| Frontend  | React 18, React Router, Bootstrap 5, Socket.IO Client, Axios |
| Backend   | Node.js, Express.js, Socket.IO, Mongoose      |
| Database  | MongoDB                                        |
| Monitoring| `ping` (ICMP), async batched loops            |
| Reports   | ExcelJS, html-pdf-node                         |
| Email     | Nodemailer + Gmail SMTP                        |

---

## Project Structure

```
code/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── cameraController.js
│   │   ├── downtimeController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── asyncHandler.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Camera.js
│   │   └── Downtime.js
│   ├── routes/
│   │   ├── cameraRoutes.js
│   │   ├── downtimeRoutes.js
│   │   └── reportRoutes.js
│   ├── services/
│   │   ├── excelImportService.js
│   │   ├── mailService.js
│   │   ├── monitorService.js
│   │   ├── reportService.js
│   │   └── socketService.js
│   ├── utils/
│   │   ├── constants.js
│   │   ├── logger.js
│   │   └── pingCamera.js
│   ├── uploads/
│   ├── logs/
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── api/api.js
    │   ├── components/
    │   │   ├── CameraTable.jsx
    │   │   ├── Loader.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── OfflineAlertToast.jsx
    │   │   ├── StatusBadge.jsx
    │   │   ├── SummaryCards.jsx
    │   │   └── ZoneCard.jsx
    │   ├── pages/
    │   │   ├── CameraManagement.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── DowntimeHistory.jsx
    │   │   ├── Reports.jsx
    │   │   └── ZonePage.jsx
    │   ├── services/socket.js
    │   ├── styles/custom.css
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── .env
```

---

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn
- Gmail account with App Password (for email alerts)

---

## Setup Instructions

### 1. Clone / navigate to project

```bash
cd /path/to/code
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` from the example:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/cctv_monitor
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16char_app_password
ADMIN_EMAIL=admin@yourcompany.com
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App passwords → Generate one for "Mail".

### 3. Seed the database (300 sample cameras)

```bash
npm run seed
```

### 4. Start the backend

```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Backend runs at: `http://localhost:5000`

### 5. Frontend Setup

```bash
cd ../frontend
npm install
```

The `.env` is pre-configured:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 6. Start the frontend

```bash
npm start
```

Frontend runs at: `http://localhost:3000`

---

## API Reference

### Camera Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | `/api/cameras`                  | Get all cameras (filterable) |
| GET    | `/api/cameras/zone/:zone`       | Cameras by zone          |
| GET    | `/api/cameras/summary/zones`    | Zone-wise summary        |
| POST   | `/api/cameras`                  | Add camera               |
| PUT    | `/api/cameras/:id`              | Update camera            |
| DELETE | `/api/cameras/:id`              | Delete camera            |
| POST   | `/api/cameras/import`           | Bulk import from Excel   |

**Query params for GET /api/cameras**: `zone`, `status`, `search`

### Downtime Endpoint

| Method | Endpoint         | Description               |
|--------|------------------|---------------------------|
| GET    | `/api/downtime`  | Downtime history          |

**Query params**: `from`, `to`, `zone`, `page`, `limit`, `search`

### Report Endpoints

| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| GET    | `/api/reports/excel`  | Download Excel      |
| GET    | `/api/reports/pdf`    | Download PDF        |

**Query params**: `from`, `to`, `zone`

---

## Socket.IO Events

| Event               | Direction       | Payload                                           |
|---------------------|-----------------|---------------------------------------------------|
| `statusChange`      | Server → Client | `{ _id, name, zone, area, ipAddress, status, lastUpdated }` |
| `cameraOfflineAlert`| Server → Client | `{ name, zone, area, ipAddress, location, downTime }` |
| `dashboardUpdate`   | Server → Client | Array of zone summaries                           |

---

## Excel Import Format

Upload `.xlsx` file with the following columns (row 1 = headers):

| Camera Name | Zone   | Area          | IP Address    | Location               |
|-------------|--------|---------------|---------------|------------------------|
| CAM-ZA-001  | Zone A | Main Entrance | 192.168.1.10  | Zone A > Main Entrance |

- Duplicate IPs are skipped automatically
- Invalid rows are reported in the response
- Maximum file size: 10MB

---

## Performance Notes

- Cameras are pinged in batches of 50 with 200ms delay between batches
- DB writes only on status change (not every ping cycle)
- Socket events emitted only when status changes
- MongoDB indexes on `zone`, `status`, `ipAddress` for fast queries
- Email alerts sent only once per outage (prevented by `alertSent` flag)

---

## Health Check

```
GET /api/health
```

Returns server uptime, environment, and timestamp.
