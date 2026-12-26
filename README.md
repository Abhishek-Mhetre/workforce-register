# Workforce Register

A web app that replaces paper registers for managing labour records, attendance, wages, leave and work checks.

## Features
- One login page. Admins go to the admin tools, labours go to their own page.
- Admin: register, edit, search and delete workers; mark attendance; approve or reject leave; record work audits; analysis charts.
- Labour: view profile, earnings, attendance and audits; apply for leave.

## Technologies and architecture
React 19 + Vite, Node.js + Express 5, MongoDB + Mongoose, JWT, bcrypt.

    React (5173) --/api--> Express (5000) --> MongoDB (27017)
    server/  models.js, auth.js, app.js, server.js, routes/, test/
    client/  src/main.jsx, src/api.jsx, src/pages/

## Install and run
Needs Node.js 20.19+ or 22.12+ and MongoDB running.

    cd server
    npm install
    copy .env.example .env      (change JWT_SECRET)
    npm start

In a second terminal:

    cd client
    npm install
    npm run dev

Open http://localhost:5173. Admin: `ADMIN` / `Admin@123`. Labours sign in with the Worker ID and password set at registration.
`ADMIN_PASSWORD` only applies when the admin account is first created.

## Screenshot (demo data)
![Analysis](screenshots/image.png)

## Testing
`cd server && npm test` (MongoDB must be running; it uses and clears the `workforce_test` database).
Covers Aadhaar validation, duplicate registration, role restrictions, attendance and expense, overlapping leave, leave approval, audit rating limits and worker deletion.

## Known limitations
- Aadhaar numbers are stored unencrypted. Use dummy data only.
- No password change, login rate limiting or HTTPS setup.
- Deleting a worker permanently removes their history, which also lowers past expense totals.
- Expenses count recorded wages only (no overtime or deductions). Approved leave does not mark attendance.
- No pagination.

## Code0 usage experience
<!-- Fill in only with work you actually did in Code0. -->
| Activity | What I asked Code0 | How it helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1. Project Development |Help me build a Workforce Register application with a React frontend and Node.js backend, including employee management features. |Helped structure the application, develop frontend components, and connect the frontend with backend APIs. |Checked employee-related forms, API requests, data submission, and application functionality. |Developed a working full-stack Workforce Register application. |
| 2. Database Integration & Debugging |Help me connect the Node.js backend with MongoDB Atlas and troubleshoot database connection errors. |Helped identify MongoDB connection issues, environment variable configuration, and database authentication problems. |Checked .env configuration, MongoDB connection settings, and backend server logs. |Improved database connectivity and backend configuration. |
| 3.Deployment & Testing |Help me deploy the application using GitHub and Render and troubleshoot deployment and routing errors. |Helped identify deployment configuration issues, Node.js version settings, and API routing problems. |Tested deployment logs, backend API endpoints, and frontend-backend communication. |Published the project source code on GitHub and worked on resolving deployment issues. |
