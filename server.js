// ==========================================
// Student Management System Server Entry Point
// Configures Express, middleware, routes, and DB
// ==========================================

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./src/config/db');

// Import Route Handlers
const authRoutes = require('./src/routes/auth');
const adminRoutes = require('./src/routes/admin');
const teacherRoutes = require('./src/routes/teacher');
const studentRoutes = require('./src/routes/student');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and request body parser
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend assets
app.use(express.static(path.join(__dirname, 'public')));

// Bind API routing prefixes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/student', studentRoutes);

// Fallback index.html router for SPA
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Database connection pool and server listener
async function startServer() {
    console.log("Initializing database connection pool...");
    const dbConnected = await db.connect();
    
    app.listen(PORT, () => {
        console.log("==========================================================");
        console.log(`System server running successfully on port: ${PORT}`);
        console.log(`Local Access URL: http://localhost:${PORT}`);
        console.log(`Database Mode: ${db.dbRepo.getMode().toUpperCase()}`);
        console.log("==========================================================");
    });
}

startServer();
