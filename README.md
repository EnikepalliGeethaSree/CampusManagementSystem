# Campus Management System

A full-stack web application for managing common campus activities and administrative workflows. The system provides role-based access for students, faculty, administrators, estate-office staff, lab technicians, and class representatives.

## Features

### Authentication and user management
- User registration with administrator approval.
- Role-based login and protected API routes.
- Admin views for pending, approved, and rejected registration requests.
- Admin actions to approve, reject, edit, and delete user accounts.
- Password reset flow using an email OTP.

### Hall management and bookings
- Admin can create and view campus halls.
- Faculty can request hall bookings by selecting a hall, date, time slot, and purpose.
- The backend checks for overlapping pending or approved bookings.
- Estate-office users can approve or reject booking requests.

### Laboratory management
- Admin can create and view laboratories.
- Faculty can submit lab booking requests.
- The backend checks for overlapping lab reservations.
- Lab technicians can approve or reject lab booking requests.

### Campus issue reporting
- Faculty, class representatives, and lab technicians can report campus issues.
- Reports capture location type, location name, issue category, optional asset number, and description.
- Estate-office users can view reports and update their status to `open`, `in-progress`, or `resolved`.
- Report visibility is role-based.

### Events and notifications
- Admin can create, update, complete, and delete events.
- Event records include venue, agenda, date, time, organizer, registration status, fee, extra details, and an optional PNG flyer.
- The backend creates notifications for relevant users when events are created.
- Notifications are stored and can be marked as read.
- Socket.IO is used for real-time notification delivery.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript (ES modules), Vite |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Real-time communication | Socket.IO |
| Email | Nodemailer (SMTP / Ethereal test account) |
| File uploads | Multer |

## Project Structure

```text
CampusManagementSystem/
├── backend/
│   ├── config/             # MongoDB connection
│   ├── middleware/         # Authentication and authorization
│   ├── models/             # Mongoose schemas
│   ├── routes/             # REST API routes
│   ├── uploads/            # Uploaded event flyer files
│   ├── utils/              # Email utility
│   ├── package.json
│   ├── seed.js             # Initial halls, labs, and admin seed data
│   └── server.js           # Express and Socket.IO server
└── frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── api.js
    │   ├── bookings.js
    │   ├── dashboard.js
    │   ├── events.js
    │   ├── issues.js
    │   ├── layout.js
    │   ├── login.js
    │   ├── register.js
    │   ├── userManagement.js
    │   └── main.js
    ├── index.html
    └── package.json
```

## Prerequisites

- Node.js and npm
- MongoDB database (local MongoDB or MongoDB Atlas)
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/EnikepalliGeethaSree/CampusManagementSystem.git
cd CampusManagementSystem
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret

# Optional: configure SMTP to send real emails.
# If these are omitted, the application attempts to use an Ethereal test account.
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password
EMAIL_FROM="Campus Manager <your_verified_sender@example.com>"
```

Use your own MongoDB connection string and a strong, private JWT secret. Do not commit `.env` or real credentials to GitHub.

Create the upload directory if it does not already exist:

```bash
mkdir -p uploads
```

Start the backend from the `backend/` directory:

```bash
npm run dev
```

The backend defaults to `http://localhost:5000`.

### 3. Configure and start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local frontend URL in the terminal (commonly `http://localhost:5173`).

The current frontend API client is configured to call:

```text
http://localhost:5000/api
```

The Socket.IO client is configured to connect to:

```text
http://localhost:5000
```

If you change the backend host or port, update the corresponding frontend configuration in `frontend/src/api.js` and `frontend/src/socket.js`.

### 4. Optional: seed initial data

The backend includes a seed script that inserts sample halls and labs and creates an initial administrator account if one does not already exist.

Run this only against a development database you are comfortable modifying. The script deletes and recreates the Hall and Lab collections before inserting its sample records.

```bash
cd backend
node seed.js
```

The seed script currently defines this initial administrator login:

- Email: `admin@admin.com`
- Password: `admin123`

Change or remove this development credential before using the application in any shared or production environment. Do not publish real credentials.

## User Roles

The application includes the following roles:

| Role | Main responsibilities represented in the application |
|---|---|
| Student | Register and access the platform after approval; receive campus event notifications |
| Faculty | Request hall and lab bookings; report campus issues |
| Administrator | Manage user approvals, halls, labs, and campus events |
| Estate Office | Review hall bookings and manage reported campus issues |
| Lab Technician | Review lab booking requests and report campus issues |
| Class Representative (CR) | Report campus issues and receive event notifications |

Available actions are enforced by backend authentication and role-authorization middleware. Exact access to individual screens and API operations is determined by the implementation.

## API Route Groups

The backend mounts these route groups under `/api`:

| Route | Purpose |
|---|---|
| `/api/auth` | Registration, login, password reset, and admin user management |
| `/api/halls` | Hall creation and listing |
| `/api/bookings` | Hall booking requests and status updates |
| `/api/labs` | Lab listing, creation, and lab booking requests |
| `/api/issues` | Campus issue reporting and status updates |
| `/api/events` | Event creation, listing, updates, and completion |
| `/api/notifications` | Retrieve notifications and mark them as read |

Protected endpoints require a valid bearer token unless the route is explicitly public (such as registration and login).

## Important Configuration and Security Notes

- Keep the backend `.env` file private. Never commit database credentials, JWT secrets, SMTP credentials, or access tokens.
- The repository archive supplied for this README contains a `backend/tokendata.txt` file with bearer tokens. Remove this file from the repository and invalidate/rotate any associated credentials or signing secrets before making the repository public. Do not reuse those tokens.
- The seed script contains a known development administrator password. Change the seed credentials before using the application beyond local development.
- Configure CORS, Socket.IO origins, HTTPS, input validation, and production secrets appropriately before deployment.
- The current frontend contains local backend URLs. Configure these for your deployment environment before hosting the application.
- Event flyer uploads currently accept PNG images.

## Current Scope

This README describes functionality and dependencies found in the supplied source archive. Deployment configuration, production hosting, automated test coverage, and a live hosted demo were not established from the supplied files.

## Contributors

Add the names and GitHub profiles of all project contributors here, and describe each person's actual contributions accurately.

---

If you use or extend this project, please configure your own environment variables and database before running it.
