# Installation & Configuration Guide

This full-stack **Student Management System** is built with a **Node.js/Express** API server and a **Bootstrap 5** frontend SPA. It features a dual-database model, connecting directly to **Oracle Database** or falling back to a **local JSON database file** (`src/config/mockDb.json`) if Oracle is not configured.

---

## 1. Prerequisites

To run the application, make sure you have the following installed:
* **Node.js** (v16 or higher) & **npm** (Node Package Manager)
* (Optional for Live Mode) **Oracle Database** (XE or Cloud Free Tier) and **Oracle Instant Client** libraries configured on your operating system PATH.

---

## 2. Installation Steps

1. **Navigate to the Project Directory**:
   ```bash
   cd d:\Assignments\PROJECTS\DBMS
   ```

2. **Install Node.js Dependencies**:
   This installs Express, JWT, bcryptjs, CORS, Dotenv, and the Oracle DB driver.
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`, then adjust the values if needed:
   ```bash
   copy .env.example .env
   ```
   ```env
   PORT=3000
   JWT_SECRET=change_this_to_a_long_random_secret
   
   # DATABASE DUAL CONFIGURATION
   DB_ORACLE_ENABLED=false
   DB_USER=SYSTEM
   DB_PASSWORD=oracle
   DB_CONNECTION_STRING=localhost:1521/XE
   ```
   > [!TIP]
   > Set `DB_ORACLE_ENABLED=true` only when you have Oracle Database running and configured. If set to `false`, the system uses the local mock JSON fallback (`src/config/mockDb.json`) which simulates all SQL scripts, procedures, and triggers locally.

---

## 3. Database SQL Script Setup (Oracle DB Mode)

If you are running in Oracle DB mode, load the SQL files inside **SQL*Plus**, **Oracle SQL Developer**, or **Oracle APEX SQL Workshop** in this exact order:

1. **`database_scripts/01_schema.sql`** (Table DDL constraints)
2. **`database_scripts/02_functions.sql`** (Helper PL/SQL functions)
3. **`database_scripts/03_procedures.sql`** (DML and Cursor procedures)
4. **`database_scripts/04_triggers.sql`** (Audits and Grade Calculation triggers)
5. **`database_scripts/05_seed_data.sql`** (Inserts sample data and compiles reports)

---

## 4. Run the Application

Start the local API and asset server:
```bash
npm start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 5. Seed Accounts for Quick Testing

You can log in to the portal using these predefined seed accounts (Password for all accounts is **`password123`**):

### A. System Administrator Portal
* **Email**: `admin@gec.edu`
* **Role select**: *System Administrator*
* **Features**: Manage students/teachers (CRUD), review system-wide averages, and view audit trail triggers.

### B. Faculty / Teacher Portal
* **Email**: `arnab@gec.edu` (CSE) or `priya@gec.edu` (ECE)
* **Role select**: *Faculty / Teacher*
* **Features**: Mark digital attendance, enter internal/external grades, and trigger report card procedure compilation.

### C. Student Portal
* **Email**: `aarav@gec.edu` (CSE) or `neha@gec.edu` (ECE)
* **Role select**: *Student Portal*
* **Features**: View profile details, attendance rate, class marks, and download compiled transcripts.
