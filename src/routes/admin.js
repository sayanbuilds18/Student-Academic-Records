// ==========================================
// Admin Management Routes (/api/admin)
// Restricts access to System Administrators
// ==========================================

const express = require('express');
const router = express.Router();
const { dbRepo } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Apply Admin checks to all endpoints in this file
router.use(authenticateToken, authorizeRoles(['admin']));

// 1. Dashboard aggregation metrics
router.get('/dashboard', async (req, res) => {
    try {
        const stats = await dbRepo.getAdminStats();
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: "Failed to load admin stats summary." });
    }
});

// 2. Student CRUD APIs
router.get('/students', async (req, res) => {
    try {
        const students = await dbRepo.getStudents();
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: "Failed to query students registry." });
    }
});

router.post('/students', async (req, res) => {
    try {
        await dbRepo.addStudent(req.body, req.user.name);
        res.status(201).json({ message: "Student registered successfully." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to create student record." });
    }
});

router.put('/students/:id', async (req, res) => {
    try {
        const student = { ...req.body, student_id: req.params.id };
        await dbRepo.updateStudent(student, req.user.name);
        res.json({ message: "Student profile updated successfully." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to edit student record." });
    }
});

router.delete('/students/:id', async (req, res) => {
    try {
        await dbRepo.deleteStudent(req.params.id, req.user.name);
        res.json({ message: "Student and all associated records deleted." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to delete student record." });
    }
});

// 3. Teacher CRUD APIs
router.get('/teachers', async (req, res) => {
    try {
        const teachers = await dbRepo.getTeachers();
        res.json(teachers);
    } catch (err) {
        res.status(500).json({ error: "Failed to query teachers directory." });
    }
});

router.post('/teachers', async (req, res) => {
    try {
        await dbRepo.addTeacher(req.body);
        res.status(201).json({ message: "Teacher account created." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to create teacher account." });
    }
});

router.put('/teachers/:id', async (req, res) => {
    try {
        const teacher = { ...req.body, teacher_id: req.params.id };
        await dbRepo.updateTeacher(teacher);
        res.json({ message: "Teacher account details updated." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to update teacher account." });
    }
});

router.delete('/teachers/:id', async (req, res) => {
    try {
        await dbRepo.deleteTeacher(req.params.id);
        res.json({ message: "Teacher account deleted." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to delete teacher account." });
    }
});

// 4. Audit Log View
router.get('/audits', async (req, res) => {
    try {
        const logs = await dbRepo.getAuditLogs();
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: "Failed to load student transaction audit logs." });
    }
});

// 5. Attendance and result reports
router.get('/reports/attendance', async (req, res) => {
    try {
        const rows = await dbRepo.getAttendanceReport(req.query);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Failed to load attendance report." });
    }
});

router.get('/reports/results', async (req, res) => {
    try {
        const rows = await dbRepo.getResultReport(req.query);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Failed to load result report." });
    }
});

// 6. Select lists (Helper endpoint)
router.get('/select-lists', async (req, res) => {
    try {
        const courses = await dbRepo.getCourses();
        const departments = await dbRepo.getDepartments();
        res.json({ courses, departments });
    } catch (err) {
        res.status(500).json({ error: "Failed to load filter dropdown select lists." });
    }
});

module.exports = router;
