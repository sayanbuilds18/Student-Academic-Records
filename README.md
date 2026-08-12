# Student Management System

A complete full-stack Student Management System for a college or university academic portal. The application uses a Bootstrap 5 frontend, a Node.js/Express REST API, JWT role-based authentication, and Oracle Database with SQL and PL/SQL deliverables. For easy demonstrations, the backend can fall back to a local JSON mock database that mirrors the Oracle tables, trigger calculations, and report-card procedure behavior.

## Core Features

- Role dashboards for Admin, Teacher, and Student
- JWT authentication with secure bcrypt password hashes
- Admin CRUD for students and teachers
- Teacher attendance marking, attendance updates, marks entry, marks edits, and marks deletion
- Automatic total marks, percentage, grade, GPA-style performance summaries, and report-card compilation
- Student profile, attendance percentage, subject marks, grades, and transcript view
- Printable report cards with PDF download
- Admin attendance and result reports with filters and CSV export
- Student search, pagination, notifications, validation, and responsive academic UI

## Technology Stack

- Frontend: HTML5, CSS3, Bootstrap 5, JavaScript
- Backend: Node.js, Express.js
- Database: Oracle Database with PL/SQL
- Authentication: JWT, bcryptjs, role-based route middleware
- Demo fallback: local JSON database at `src/config/mockDb.json`

## Folder Structure

```text
DBMS/
├── server.js
├── package.json
├── INSTALL.md
├── README.md
├── public/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── src/
│   ├── config/db.js
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js
│       ├── admin.js
│       ├── teacher.js
│       └── student.js
└── database_scripts/
    ├── 01_schema.sql
    ├── 02_functions.sql
    ├── 03_procedures.sql
    ├── 04_triggers.sql
    └── 05_seed_data.sql
```

## Database Deliverables

- Tables: admins, departments, courses, subjects, teachers, students, attendance, marks, results, report_cards, students_audit
- Procedures: `ADD_STUDENT`, `UPDATE_STUDENT`, `DELETE_STUDENT`, `GENERATE_REPORT_CARD`, `DISPLAY_STUDENT_RESULT_RECORDS`, `GENERATE_CLASS_REPORT`
- Functions: `CALCULATE_PERCENTAGE`, `CALCULATE_GRADE`, `CALCULATE_ATTENDANCE_PERCENTAGE`
- Triggers: `AUTO_TOTAL_MARKS_TRG`, `AUTO_GRADE_CALC_TRG`, `AUTO_UPDATE_PERCENTAGE_TRG`, `AUDIT_STUDENT_UPDATES_TRG`
- Sample data: `05_seed_data.sql`

## Quick Start

```bash
npm install
npm start
```

Open `http://localhost:3000`.

Default password for all seeded accounts is `password123`.

- Admin: `admin@gec.edu`
- Teacher: `arnab@gec.edu` or `priya@gec.edu`
- Student: `aarav@gec.edu` or `neha@gec.edu`

See `INSTALL.md` for Oracle setup, environment variables, and script execution order.
