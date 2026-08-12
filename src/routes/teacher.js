// ==========================================
// Teacher Management Routes (/api/teacher)
// Restricts access to Faculty Accounts
// ==========================================

const express = require('express');
const router = express.Router();
const { dbRepo } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Apply Teacher checks to all endpoints in this file
router.use(authenticateToken, authorizeRoles(['teacher']));

// 1. Dashboard aggregation metrics
router.get('/dashboard', async (req, res) => {
    try {
        const stats = await dbRepo.getTeacherStats(req.user.id);
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: "Failed to load faculty stats summary." });
    }
});

// 2. Load subjects mapped to teacher's department
router.get('/subjects', async (req, res) => {
    try {
        const subjects = await dbRepo.getSubjectsByTeacher(req.user.id);
        res.json(subjects);
    } catch (err) {
        res.status(500).json({ error: "Failed to load subjects directory." });
    }
});

router.get('/department-students', async (req, res) => {
    try {
        const students = await dbRepo.getStudentsByTeacher(req.user.id);
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: "Failed to load department student directory." });
    }
});

// 3. Load students enrolled in the subject's course
router.get('/students/:subjectId', async (req, res) => {
    try {
        const students = await dbRepo.getStudentsBySubject(req.params.subjectId);
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: "Failed to load course student roster." });
    }
});

// 4. Attendance Ledger queries & updates
router.get('/attendance/:subjectId/:date', async (req, res) => {
    try {
        const att = await dbRepo.getAttendance(req.params.subjectId, req.params.date);
        res.json(att);
    } catch (err) {
        res.status(500).json({ error: "Failed to load attendance log." });
    }
});

router.post('/attendance/:subjectId/:date', async (req, res) => {
    try {
        await dbRepo.saveAttendance(req.params.subjectId, req.params.date, req.body.records);
        res.json({ message: "Attendance ledger updated successfully." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to update attendance." });
    }
});

// 5. Marks Gradebook grid queries & updates
router.get('/marks/:subjectId', async (req, res) => {
    try {
        const marks = await dbRepo.getMarksGrid(req.params.subjectId);
        res.json(marks);
    } catch (err) {
        res.status(500).json({ error: "Failed to load gradebook grid." });
    }
});

router.post('/marks/:subjectId', async (req, res) => {
    try {
        await dbRepo.saveMarks(req.params.subjectId, req.body.records);
        res.json({ message: "Marks saved. Database triggers computed percentages and grades." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to update test scores." });
    }
});

router.delete('/marks/:subjectId/:studentId', async (req, res) => {
    try {
        await dbRepo.deleteMarks(req.params.subjectId, req.params.studentId);
        res.json({ message: "Marks and computed result row deleted." });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to delete marks." });
    }
});

// 6. Compile Report Card Procedure
router.post('/reportcard/:studentId/:semester', async (req, res) => {
    try {
        const rc = await dbRepo.generateReportCard(req.params.studentId, req.params.semester);
        res.json({ message: "Report card procedure compiled successfully.", data: rc });
    } catch (err) {
        res.status(400).json({ error: err.message || "Failed to run report compilation." });
    }
});

// Helper: Get student transcript details
router.get('/reportcard/:studentId/:semester', async (req, res) => {
    try {
        const data = await dbRepo.getReportCardDetails(req.params.studentId, req.params.semester);
        if (!data) return res.status(404).json({ error: "Student not found." });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Failed to compile student transcript." });
    }
});

module.exports = router;
