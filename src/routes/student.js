// ==========================================
// Student Panel Routes (/api/student)
// Restricts access to Student Accounts
// ==========================================

const express = require('express');
const router = express.Router();
const { dbRepo } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Apply Student check to all endpoints in this file
router.use(authenticateToken, authorizeRoles(['student']));

// 1. Student dashboard stats (profile, grades summary, attendance)
router.get('/dashboard', async (req, res) => {
    try {
        const data = await dbRepo.getStudentStats(req.user.id);
        if (!data) return res.status(404).json({ error: "Student profile not found." });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Failed to load student dashboard stats." });
    }
});

// 2. Fetch compiled report card transcript details
router.get('/reportcard/:semester', async (req, res) => {
    try {
        const semester = Number(req.params.semester);
        const data = await dbRepo.getReportCardDetails(req.user.id, semester);
        if (!data) return res.status(404).json({ error: "Student not found." });
        
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Failed to compile student report card." });
    }
});

module.exports = router;
