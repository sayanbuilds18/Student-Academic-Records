// ==========================================
// Database Connection Setup & Fallback Engine
// Configures Oracle DB or falls back to JSON DB
// ==========================================

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Attempt to load oracledb
let oracledb;
try {
    oracledb = require('oracledb');
    // Enable autoCommit globally for easy execution
    oracledb.autoCommit = true;
} catch (err) {
    console.warn("Oracle DB driver (oracledb) not installed or instant client missing. Running in JSON Mock Fallback Mode.");
}

// Env vars configuration
const dbConfig = {
    user: process.env.DB_USER || 'SYSTEM',
    password: process.env.DB_PASSWORD || 'oracle',
    connectString: process.env.DB_CONNECTION_STRING || 'localhost:1521/XE',
    oracleEnabled: process.env.DB_ORACLE_ENABLED === 'true'
};

const MOCK_DB_PATH = path.join(__dirname, 'mockDb.json');

// Global connection pool placeholder
let pool = null;
let mode = 'mock';

// --- MOCK DATABASE SEED DATA (Used if mockDb.json is missing) ---
const DEFAULT_SALT = bcrypt.genSaltSync(10);
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('password123', DEFAULT_SALT);

const SEED_DATA = {
    admins: [
        { admin_id: 1, full_name: "System Administrator", email: "admin@gec.edu", password: DEFAULT_PASSWORD_HASH }
    ],
    departments: [
        { department_id: 1, department_name: "Computer Science & Engineering" },
        { department_id: 2, department_name: "Electronics & Communication Engineering" },
        { department_id: 3, department_name: "Mechanical Engineering" }
    ],
    courses: [
        { course_id: 1, course_name: "B.Tech Computer Science", department_id: 1 },
        { course_id: 2, course_name: "B.Tech Electronics", department_id: 2 }
    ],
    subjects: [
        { subject_id: 1, subject_name: "Database Management Systems", course_id: 1, max_marks: 100, passing_marks: 40 },
        { subject_id: 2, subject_name: "Data Structures & Algorithms", course_id: 1, max_marks: 100, passing_marks: 40 },
        { subject_id: 3, subject_name: "Web Technologies", course_id: 1, max_marks: 100, passing_marks: 40 },
        { subject_id: 4, subject_name: "Computer Networks", course_id: 1, max_marks: 100, passing_marks: 40 },
        { subject_id: 5, subject_name: "Digital Signal Processing", course_id: 2, max_marks: 100, passing_marks: 40 },
        { subject_id: 6, subject_name: "Microprocessors & Controllers", course_id: 2, max_marks: 100, passing_marks: 40 },
        { subject_id: 7, subject_name: "Analog Circuits", course_id: 2, max_marks: 100, passing_marks: 40 }
    ],
    teachers: [
        { teacher_id: 1, full_name: "Prof. Arnab Sen", email: "arnab@gec.edu", phone: "+91 98765 43210", department_id: 1, password: DEFAULT_PASSWORD_HASH },
        { teacher_id: 2, full_name: "Dr. Priya Nair", email: "priya@gec.edu", phone: "+91 98765 43211", department_id: 2, password: DEFAULT_PASSWORD_HASH }
    ],
    students: [
        { student_id: 1, roll_no: "CSE-2024-001", full_name: "Aarav Sharma", course_id: 1, semester: 4, email: "aarav@gec.edu", phone: "+91 99999 11111", address: "12 Lake View Road, Kolkata", dob: "2004-05-15", password: DEFAULT_PASSWORD_HASH },
        { student_id: 2, roll_no: "CSE-2024-002", full_name: "Aditi Verma", course_id: 1, semester: 4, email: "aditi@gec.edu", phone: "+91 99999 22222", address: "34 Salt Lake Sect 3, Kolkata", dob: "2004-08-22", password: DEFAULT_PASSWORD_HASH },
        { student_id: 3, roll_no: "CSE-2024-003", full_name: "Rohan Gupta", course_id: 1, semester: 4, email: "rohan@gec.edu", phone: "+91 99999 33333", address: "56 Park Street, Kolkata", dob: "2004-11-03", password: DEFAULT_PASSWORD_HASH },
        { student_id: 4, roll_no: "ECE-2024-001", full_name: "Neha Iyer", course_id: 2, semester: 4, email: "neha@gec.edu", phone: "+91 99999 44444", address: "78 Southern Ave, Kolkata", dob: "2004-03-10", password: DEFAULT_PASSWORD_HASH }
    ],
    attendance: [
        { attendance_id: 1, student_id: 1, subject_id: 1, attendance_date: "2026-06-01", status: "Present" },
        { attendance_id: 2, student_id: 1, subject_id: 1, attendance_date: "2026-06-02", status: "Present" },
        { attendance_id: 3, student_id: 1, subject_id: 1, attendance_date: "2026-06-03", status: "Absent" },
        { attendance_id: 4, student_id: 1, subject_id: 1, attendance_date: "2026-06-04", status: "Present" },
        { attendance_id: 5, student_id: 1, subject_id: 1, attendance_date: "2026-06-05", status: "Present" },
        { attendance_id: 6, student_id: 2, subject_id: 1, attendance_date: "2026-06-01", status: "Present" },
        { attendance_id: 7, student_id: 2, subject_id: 1, attendance_date: "2026-06-02", status: "Present" },
        { attendance_id: 8, student_id: 2, subject_id: 1, attendance_date: "2026-06-03", status: "Present" },
        { attendance_id: 9, student_id: 2, subject_id: 1, attendance_date: "2026-06-04", status: "Present" },
        { attendance_id: 10, student_id: 2, subject_id: 1, attendance_date: "2026-06-05", status: "Present" },
        { attendance_id: 11, student_id: 3, subject_id: 1, attendance_date: "2026-06-01", status: "Absent" },
        { attendance_id: 12, student_id: 3, subject_id: 1, attendance_date: "2026-06-02", status: "Present" },
        { attendance_id: 13, student_id: 3, subject_id: 1, attendance_date: "2026-06-03", status: "Absent" },
        { attendance_id: 14, student_id: 3, subject_id: 1, attendance_date: "2026-06-04", status: "Present" },
        { attendance_id: 15, student_id: 3, subject_id: 1, attendance_date: "2026-06-05", status: "Present" },
        { attendance_id: 16, student_id: 4, subject_id: 5, attendance_date: "2026-06-01", status: "Present" },
        { attendance_id: 17, student_id: 4, subject_id: 5, attendance_date: "2026-06-02", status: "Present" },
        { attendance_id: 18, student_id: 4, subject_id: 5, attendance_date: "2026-06-03", status: "Present" },
        { attendance_id: 19, student_id: 4, subject_id: 5, attendance_date: "2026-06-04", status: "Present" },
        { attendance_id: 20, student_id: 4, subject_id: 5, attendance_date: "2026-06-05", status: "Present" }
    ],
    marks: [
        { mark_id: 1, student_id: 1, subject_id: 1, internal_marks: 25, external_marks: 62, total_marks: 87 },
        { mark_id: 2, student_id: 1, subject_id: 2, internal_marks: 22, external_marks: 58, total_marks: 80 },
        { mark_id: 3, student_id: 1, subject_id: 3, internal_marks: 24, external_marks: 67, total_marks: 91 },
        { mark_id: 4, student_id: 1, subject_id: 4, internal_marks: 18, external_marks: 54, total_marks: 72 },
        { mark_id: 5, student_id: 2, subject_id: 1, internal_marks: 28, external_marks: 68, total_marks: 96 },
        { mark_id: 6, student_id: 2, subject_id: 2, internal_marks: 27, external_marks: 65, total_marks: 92 },
        { mark_id: 7, student_id: 2, subject_id: 3, internal_marks: 26, external_marks: 68, total_marks: 94 },
        { mark_id: 8, student_id: 2, subject_id: 4, internal_marks: 25, external_marks: 60, total_marks: 85 },
        { mark_id: 9, student_id: 3, subject_id: 1, internal_marks: 15, external_marks: 30, total_marks: 45 },
        { mark_id: 10, student_id: 3, subject_id: 2, internal_marks: 18, external_marks: 45, total_marks: 63 },
        { mark_id: 11, student_id: 3, subject_id: 3, internal_marks: 12, external_marks: 25, total_marks: 37 },
        { mark_id: 12, student_id: 3, subject_id: 4, internal_marks: 14, external_marks: 40, total_marks: 54 },
        { mark_id: 13, student_id: 4, subject_id: 5, internal_marks: 23, external_marks: 58, total_marks: 81 },
        { mark_id: 14, student_id: 4, subject_id: 6, internal_marks: 21, external_marks: 52, total_marks: 73 },
        { mark_id: 15, student_id: 4, subject_id: 7, internal_marks: 24, external_marks: 62, total_marks: 86 }
    ],
    results: [],
    report_cards: [],
    audits: []
};

// Initial calculations for seeded data in Mock DB
function compileInitialMockData(mockDb) {
    // 1. Emulate triggers for all seeded marks
    mockDb.marks.forEach(m => {
        const subject = mockDb.subjects.find(s => s.subject_id == m.subject_id);
        const max = subject ? subject.max_marks : 100;
        const percentage = Number(((m.total_marks / max) * 100).toFixed(2));
        
        let grade = 'F';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B+';
        else if (percentage >= 60) grade = 'B';
        else if (percentage >= 50) grade = 'C';
        else if (percentage >= 40) grade = 'D';

        const resIdx = mockDb.results.findIndex(r => r.student_id == m.student_id && r.subject_id == m.subject_id);
        const resObj = { student_id: m.student_id, subject_id: m.subject_id, percentage, grade };
        if (resIdx !== -1) {
            mockDb.results[resIdx] = { ...mockDb.results[resIdx], ...resObj };
        } else {
            mockDb.results.push({ result_id: mockDb.results.length + 1, ...resObj });
        }
    });

    // 2. Emulate procedures for initial report cards
    [1, 2, 3, 4].forEach(sid => {
        const student = mockDb.students.find(s => s.student_id == sid);
        const studentResults = mockDb.results.filter(r => r.student_id == sid);
        
        let totalMax = 0;
        let totalObtained = 0;
        studentResults.forEach(r => {
            const subject = mockDb.subjects.find(s => s.subject_id == r.subject_id);
            const mark = mockDb.marks.find(m => m.student_id == sid && m.subject_id == r.subject_id);
            if (subject && mark) {
                totalMax += subject.max_marks;
                totalObtained += mark.total_marks;
            }
        });

        const overallPercent = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
        let overallGrade = 'F';
        if (overallPercent >= 90) overallGrade = 'A+';
        else if (overallPercent >= 80) overallGrade = 'A';
        else if (overallPercent >= 70) overallGrade = 'B+';
        else if (overallPercent >= 60) overallGrade = 'B';
        else if (overallPercent >= 50) overallGrade = 'C';
        else if (overallPercent >= 40) overallGrade = 'D';

        // Calculate attendance percent (mock calculation)
        const totalDays = mockDb.attendance.filter(a => a.student_id == sid).length;
        const presentDays = mockDb.attendance.filter(a => a.student_id == sid && a.status === 'Present').length;
        const attendPct = totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(2)) : 100;

        let remarks = 'Steady progress.';
        if (overallGrade === 'A+') remarks = 'Outstanding academic performance.';
        else if (overallGrade === 'A') remarks = 'Excellent performance.';
        else if (overallGrade === 'F') remarks = 'Fail. Needs immediate improvement.';

        mockDb.report_cards.push({
            report_card_id: mockDb.report_cards.length + 1,
            student_id: sid,
            semester: student ? student.semester : 4,
            overall_grade: overallGrade,
            total_percent: overallPercent,
            attend_percent: attendPct,
            remarks,
            generated_date: new Date().toLocaleDateString()
        });
    });
}

// Write/Read helper
function readMockDB() {
    if (!fs.existsSync(MOCK_DB_PATH)) {
        const mockDb = JSON.parse(JSON.stringify(SEED_DATA));
        compileInitialMockData(mockDb);
        fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(mockDb, null, 2));
        return mockDb;
    }
    return JSON.parse(fs.readFileSync(MOCK_DB_PATH));
}

function writeMockDB(data) {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(data, null, 2));
}

function calculatePercentage(obtained, max) {
    const numericMax = Number(max) || 0;
    if (numericMax <= 0) return 0;
    return Number(((Number(obtained) / numericMax) * 100).toFixed(2));
}

function calculateGrade(percentage) {
    const pct = Number(percentage) || 0;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
}

function calculateAttendancePercentage(mock, studentId) {
    const rows = mock.attendance.filter(a => a.student_id == studentId);
    if (rows.length === 0) return 100;
    const present = rows.filter(a => a.status === 'Present').length;
    return calculatePercentage(present, rows.length);
}

function buildRemarks(grade) {
    if (grade === 'A+') return 'Outstanding academic performance. Keep it up!';
    if (grade === 'A') return 'Excellent performance. Keep working hard.';
    if (grade === 'B+' || grade === 'B') return 'Good progress. Steady academic achievement.';
    if (grade === 'C' || grade === 'D') return 'Pass grade. Needs improvement in core subjects.';
    return 'Academic fail. Consult your course tutor immediately.';
}

function compileMockReportCard(studentId, semester) {
    const mock = readMockDB();
    const student = mock.students.find(s => s.student_id == studentId);
    if (!student) throw new Error('Student not found');

    const courseSubjects = mock.subjects.filter(sub => sub.course_id == student.course_id);
    let totalMax = 0;
    let totalObtained = 0;

    courseSubjects.forEach(subject => {
        const mark = mock.marks.find(m => m.student_id == studentId && m.subject_id == subject.subject_id);
        if (mark) {
            totalMax += Number(subject.max_marks) || 100;
            totalObtained += Number(mark.total_marks) || (Number(mark.internal_marks) + Number(mark.external_marks));
        }
    });

    const totalPercent = totalMax > 0 ? calculatePercentage(totalObtained, totalMax) : 0;
    const overallGrade = calculateGrade(totalPercent);
    const attendPercent = calculateAttendancePercentage(mock, studentId);
    const remarks = buildRemarks(overallGrade);

    const report = {
        student_id: Number(studentId),
        semester: Number(semester),
        overall_grade: overallGrade,
        total_percent: totalPercent,
        attend_percent: attendPercent,
        remarks,
        generated_date: new Date().toISOString().slice(0, 10)
    };

    const existingIdx = mock.report_cards.findIndex(r => r.student_id == studentId && r.semester == semester);
    if (existingIdx !== -1) {
        mock.report_cards[existingIdx] = { ...mock.report_cards[existingIdx], ...report };
    } else {
        const nextId = mock.report_cards.length ? Math.max(...mock.report_cards.map(r => r.report_card_id)) + 1 : 1;
        mock.report_cards.push({ report_card_id: nextId, ...report });
    }

    writeMockDB(mock);
    return existingIdx !== -1 ? mock.report_cards[existingIdx] : mock.report_cards[mock.report_cards.length - 1];
}

// --- DATABASE CONNECTIVITY HANDLER ---
async function connect() {
    if (dbConfig.oracleEnabled && oracledb) {
        try {
            pool = await oracledb.createPool(dbConfig);
            mode = 'oracle';
            console.log(`Successfully established connection pool to Oracle Database at ${dbConfig.connectString}`);
            return true;
        } catch (err) {
            console.error("Failed to connect to live Oracle Database. Falling back to JSON DB mode. Error details:", err.message);
            mode = 'mock';
            readMockDB(); // Seed mock DB
            return false;
        }
    } else {
        mode = 'mock';
        readMockDB(); // Seed mock DB
        console.log("Oracle Integration disabled or driver unavailable. running in Mock DB Fallback Mode.");
        return false;
    }
}

// Execute query (READ)
async function query(sql, binds = {}, options = {}) {
    if (mode === 'oracle' && pool) {
        let conn;
        try {
            conn = await pool.getConnection();
            const result = await conn.execute(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT, ...options });
            return result.rows;
        } catch (err) {
            console.error("Oracle query error:", err);
            throw err;
        } finally {
            if (conn) {
                try { await conn.close(); } catch (e) {}
            }
        }
    } else {
        // Fallback simulation
        throw new Error("Raw SQL execution is disabled in Mock Mode. Use repository methods instead.");
    }
}

// Execute SQL/PLSQL block (DML / DDL)
async function execute(sql, binds = {}, options = {}) {
    if (mode === 'oracle' && pool) {
        let conn;
        try {
            conn = await pool.getConnection();
            const result = await conn.execute(sql, binds, options);
            return result;
        } catch (err) {
            console.error("Oracle execution error:", err);
            throw err;
        } finally {
            if (conn) {
                try { await conn.close(); } catch (e) {}
            }
        }
    } else {
        // Fallback simulation
        throw new Error("Raw PL/SQL block execution is disabled in Mock Mode. Use repository methods instead.");
    }
}

// --- REPOSITORY LAYER (Dual Oracle SQL + JS Simulation) ---

const dbRepo = {
    getMode: () => mode,

    // Login queries
    getUserByEmail: async (email, role) => {
        if (mode === 'oracle') {
            let sql = '';
            if (role === 'admin') sql = 'SELECT * FROM ADMINS WHERE EMAIL = :email';
            else if (role === 'teacher') sql = 'SELECT * FROM TEACHERS WHERE EMAIL = :email';
            else if (role === 'student') sql = 'SELECT * FROM STUDENTS WHERE EMAIL = :email';
            
            const rows = await query(sql, { email });
            return rows[0] ? { ...rows[0], id: rows[0].ADMIN_ID || rows[0].TEACHER_ID || rows[0].STUDENT_ID } : null;
        } else {
            const mock = readMockDB();
            let user = null;
            if (role === 'admin') user = mock.admins.find(u => u.email === email);
            else if (role === 'teacher') user = mock.teachers.find(u => u.email === email);
            else if (role === 'student') user = mock.students.find(u => u.email === email);
            
            return user ? { ...user, id: user.admin_id || user.teacher_id || user.student_id } : null;
        }
    },

    // Admin: Manage Students (CRUD)
    getStudents: async () => {
        if (mode === 'oracle') {
            return await query(`
                SELECT s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, s.SEMESTER, s.EMAIL, s.PHONE, s.ADDRESS, 
                       TO_CHAR(s.DOB, 'YYYY-MM-DD') as DOB, c.COURSE_NAME, c.COURSE_ID 
                FROM STUDENTS s 
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID 
                ORDER BY s.STUDENT_ID DESC
            `);
        } else {
            const mock = readMockDB();
            return mock.students.map(s => {
                const c = mock.courses.find(course => course.course_id == s.course_id);
                return {
                    STUDENT_ID: s.student_id,
                    ROLL_NO: s.roll_no,
                    FULL_NAME: s.full_name,
                    SEMESTER: s.semester,
                    EMAIL: s.email,
                    PHONE: s.phone,
                    ADDRESS: s.address,
                    DOB: s.dob,
                    COURSE_NAME: c ? c.course_name : 'N/A',
                    COURSE_ID: s.course_id
                };
            });
        }
    },

    addStudent: async (s, userOperator = 'ADMIN') => {
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(s.password || 'password123', salt);
        const email = (s.email || '').toLowerCase().trim();
        if (mode === 'oracle') {
            await execute(
                `BEGIN ADD_STUDENT(:roll, :name, :course, :sem, :email, :phone, :address, TO_DATE(:dob, 'YYYY-MM-DD'), :pwd); END;`,
                {
                    roll: s.roll_no,
                    name: s.full_name,
                    course: s.course_id,
                    sem: s.semester,
                    email,
                    phone: s.phone,
                    address: s.address,
                    dob: s.dob,
                    pwd: hashedPassword
                }
            );
        } else {
            const mock = readMockDB();
            if (mock.students.some(st => st.roll_no === s.roll_no || st.email === email)) {
                throw new Error("Roll number or Email already registered (Unique Constraint)");
            }
            const nextId = mock.students.length ? Math.max(...mock.students.map(st => st.student_id)) + 1 : 1;
            const newStudent = {
                student_id: nextId,
                roll_no: s.roll_no,
                full_name: s.full_name,
                course_id: Number(s.course_id),
                semester: Number(s.semester),
                email,
                phone: s.phone,
                address: s.address,
                dob: s.dob,
                password: hashedPassword
            };
            mock.students.push(newStudent);
            writeMockDB(mock);
        }
    },

    updateStudent: async (s, userOperator = 'ADMIN') => {
        const email = (s.email || '').toLowerCase().trim();
        if (mode === 'oracle') {
            await execute(
                `BEGIN UPDATE_STUDENT(:id, :name, :course, :sem, :email, :phone, :address, TO_DATE(:dob, 'YYYY-MM-DD')); END;`,
                {
                    id: s.student_id,
                    name: s.full_name,
                    course: s.course_id,
                    sem: s.semester,
                    email,
                    phone: s.phone,
                    address: s.address,
                    dob: s.dob
                }
            );
        } else {
            const mock = readMockDB();
            const idx = mock.students.findIndex(st => st.student_id == s.student_id);
            if (idx === -1) throw new Error("Student not found");
            if (mock.students.some(st => st.student_id != s.student_id && st.email === email)) {
                throw new Error("Email already registered to another student");
            }
            
            const oldStudent = mock.students[idx];

            // Emulate audit trigger
            const auditId = mock.audits.length ? Math.max(...mock.audits.map(a => a.audit_id)) + 1 : 1;
            mock.audits.push({
                audit_id: auditId,
                student_id: Number(s.student_id),
                action: 'UPDATE',
                old_name: oldStudent.full_name,
                new_name: s.full_name,
                changed_by: userOperator,
                changed_date: new Date().toISOString()
            });

            mock.students[idx] = {
                ...oldStudent,
                full_name: s.full_name,
                course_id: Number(s.course_id),
                semester: Number(s.semester),
                email,
                phone: s.phone,
                address: s.address,
                dob: s.dob
            };
            writeMockDB(mock);
        }
    },

    deleteStudent: async (studentId, userOperator = 'ADMIN') => {
        if (mode === 'oracle') {
            await execute(`BEGIN DELETE_STUDENT(:id); END;`, { id: studentId });
        } else {
            const mock = readMockDB();
            const idx = mock.students.findIndex(st => st.student_id == studentId);
            if (idx === -1) throw new Error("Student not found");
            
            const oldStudent = mock.students[idx];

            // Emulate audit trigger
            const auditId = mock.audits.length ? Math.max(...mock.audits.map(a => a.audit_id)) + 1 : 1;
            mock.audits.push({
                audit_id: auditId,
                student_id: Number(studentId),
                action: 'DELETE',
                old_name: oldStudent.full_name,
                new_name: null,
                changed_by: userOperator,
                changed_date: new Date().toISOString()
            });

            // Cascading deletions
            mock.students = mock.students.filter(st => st.student_id != studentId);
            mock.attendance = mock.attendance.filter(a => a.student_id != studentId);
            mock.marks = mock.marks.filter(m => m.student_id != studentId);
            mock.results = mock.results.filter(r => r.student_id != studentId);
            mock.report_cards = mock.report_cards.filter(r => r.student_id != studentId);
            
            writeMockDB(mock);
        }
    },

    // Admin: Manage Teachers (CRUD)
    getTeachers: async () => {
        if (mode === 'oracle') {
            return await query(`
                SELECT t.TEACHER_ID, t.FULL_NAME, t.EMAIL, t.PHONE, d.DEPARTMENT_NAME, d.DEPARTMENT_ID
                FROM TEACHERS t
                JOIN DEPARTMENTS d ON t.DEPARTMENT_ID = d.DEPARTMENT_ID
                ORDER BY t.TEACHER_ID DESC
            `);
        } else {
            const mock = readMockDB();
            return mock.teachers.map(t => {
                const d = mock.departments.find(dept => dept.department_id == t.department_id);
                return {
                    TEACHER_ID: t.teacher_id,
                    FULL_NAME: t.full_name,
                    EMAIL: t.email,
                    PHONE: t.phone,
                    DEPARTMENT_NAME: d ? d.department_name : 'N/A',
                    DEPARTMENT_ID: t.department_id
                };
            });
        }
    },

    addTeacher: async (t) => {
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(t.password || 'password123', salt);
        const email = (t.email || '').toLowerCase().trim();
        if (mode === 'oracle') {
            await execute(
                `INSERT INTO TEACHERS (FULL_NAME, EMAIL, PHONE, DEPARTMENT_ID, PASSWORD) 
                 VALUES (:name, :email, :phone, :dept, :pwd)`,
                {
                    name: t.full_name,
                    email,
                    phone: t.phone,
                    dept: t.department_id,
                    pwd: hashedPassword
                }
            );
        } else {
            const mock = readMockDB();
            if (mock.teachers.some(teacher => teacher.email === email)) {
                throw new Error("Teacher Email already exists!");
            }
            const nextId = mock.teachers.length ? Math.max(...mock.teachers.map(teacher => teacher.teacher_id)) + 1 : 1;
            mock.teachers.push({
                teacher_id: nextId,
                full_name: t.full_name,
                email,
                phone: t.phone,
                department_id: Number(t.department_id),
                password: hashedPassword
            });
            writeMockDB(mock);
        }
    },

    updateTeacher: async (t) => {
        const email = (t.email || '').toLowerCase().trim();
        if (mode === 'oracle') {
            await execute(
                `UPDATE TEACHERS SET FULL_NAME = :name, EMAIL = :email, PHONE = :phone, DEPARTMENT_ID = :dept WHERE TEACHER_ID = :id`,
                { name: t.full_name, email, phone: t.phone, dept: t.department_id, id: t.teacher_id }
            );
        } else {
            const mock = readMockDB();
            const idx = mock.teachers.findIndex(teacher => teacher.teacher_id == t.teacher_id);
            if (idx === -1) throw new Error("Teacher not found");
            if (mock.teachers.some(teacher => teacher.teacher_id != t.teacher_id && teacher.email === email)) {
                throw new Error("Teacher Email already exists!");
            }
            mock.teachers[idx] = {
                ...mock.teachers[idx],
                full_name: t.full_name,
                email,
                phone: t.phone,
                department_id: Number(t.department_id)
            };
            writeMockDB(mock);
        }
    },

    deleteTeacher: async (teacherId) => {
        if (mode === 'oracle') {
            await execute(`DELETE FROM TEACHERS WHERE TEACHER_ID = :id`, { id: teacherId });
        } else {
            const mock = readMockDB();
            mock.teachers = mock.teachers.filter(teacher => teacher.teacher_id != teacherId);
            writeMockDB(mock);
        }
    },

    // Dynamic Select lists
    getCourses: async () => {
        if (mode === 'oracle') return await query(`SELECT COURSE_ID, COURSE_NAME FROM COURSES ORDER BY COURSE_NAME`);
        return readMockDB().courses.map(c => ({ COURSE_ID: c.course_id, COURSE_NAME: c.course_name }));
    },

    getDepartments: async () => {
        if (mode === 'oracle') return await query(`SELECT DEPARTMENT_ID, DEPARTMENT_NAME FROM DEPARTMENTS ORDER BY DEPARTMENT_NAME`);
        return readMockDB().departments.map(d => ({ DEPARTMENT_ID: d.department_id, DEPARTMENT_NAME: d.department_name }));
    },

    getSubjectsByTeacher: async (teacherId) => {
        if (mode === 'oracle') {
            // Select subjects taught in courses under teacher's department
            return await query(`
                SELECT s.SUBJECT_ID, s.SUBJECT_NAME, c.COURSE_NAME 
                FROM SUBJECTS s
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                JOIN TEACHERS t ON c.DEPARTMENT_ID = t.DEPARTMENT_ID
                WHERE t.TEACHER_ID = :id
                ORDER BY s.SUBJECT_NAME
            `, { id: teacherId });
        } else {
            const mock = readMockDB();
            const teacher = mock.teachers.find(t => t.teacher_id == teacherId);
            if (!teacher) return [];
            
            const teacherCourses = mock.courses.filter(c => c.department_id == teacher.department_id).map(c => c.course_id);
            return mock.subjects.filter(s => teacherCourses.includes(s.course_id)).map(s => {
                const c = mock.courses.find(course => course.course_id == s.course_id);
                return {
                    SUBJECT_ID: s.subject_id,
                    SUBJECT_NAME: s.subject_name,
                    COURSE_NAME: c ? c.course_name : 'N/A'
                };
            });
        }
    },

    getStudentsByTeacher: async (teacherId) => {
        if (mode === 'oracle') {
            return await query(`
                SELECT DISTINCT s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, s.SEMESTER, c.COURSE_NAME, c.COURSE_ID
                FROM STUDENTS s
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                JOIN TEACHERS t ON c.DEPARTMENT_ID = t.DEPARTMENT_ID
                WHERE t.TEACHER_ID = :id
                ORDER BY s.ROLL_NO
            `, { id: teacherId });
        } else {
            const mock = readMockDB();
            const teacher = mock.teachers.find(t => t.teacher_id == teacherId);
            if (!teacher) return [];

            const courseIds = mock.courses
                .filter(c => c.department_id == teacher.department_id)
                .map(c => c.course_id);

            return mock.students
                .filter(s => courseIds.includes(s.course_id))
                .sort((a, b) => a.roll_no.localeCompare(b.roll_no))
                .map(s => {
                    const course = mock.courses.find(c => c.course_id == s.course_id);
                    return {
                        STUDENT_ID: s.student_id,
                        ROLL_NO: s.roll_no,
                        FULL_NAME: s.full_name,
                        SEMESTER: s.semester,
                        COURSE_NAME: course ? course.course_name : 'N/A',
                        COURSE_ID: s.course_id
                    };
                });
        }
    },

    // Teacher Attendance Registry
    getStudentsBySubject: async (subjectId) => {
        if (mode === 'oracle') {
            return await query(`
                SELECT s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, s.SEMESTER 
                FROM STUDENTS s
                JOIN SUBJECTS sub ON s.COURSE_ID = sub.COURSE_ID
                WHERE sub.SUBJECT_ID = :id
                ORDER BY s.ROLL_NO
            `, { id: subjectId });
        } else {
            const mock = readMockDB();
            const subject = mock.subjects.find(sub => sub.subject_id == subjectId);
            if (!subject) return [];
            return mock.students.filter(s => s.course_id == subject.course_id).map(s => ({
                STUDENT_ID: s.student_id,
                ROLL_NO: s.roll_no,
                FULL_NAME: s.full_name,
                SEMESTER: s.semester
            }));
        }
    },

    getAttendance: async (subjectId, date) => {
        if (mode === 'oracle') {
            return await query(`
                SELECT STUDENT_ID, STATUS 
                FROM ATTENDANCE 
                WHERE SUBJECT_ID = :subId AND ATTENDANCE_DATE = TO_DATE(:attDate, 'YYYY-MM-DD')
            `, { subId: subjectId, attDate: date });
        } else {
            const mock = readMockDB();
            return mock.attendance.filter(a => a.subject_id == subjectId && a.attendance_date === date).map(a => ({
                STUDENT_ID: a.student_id,
                STATUS: a.status
            }));
        }
    },

    saveAttendance: async (subjectId, date, records) => {
        if (mode === 'oracle') {
            for (let r of records) {
                await execute(`
                    MERGE INTO ATTENDANCE a
                    USING DUAL
                    ON (a.STUDENT_ID = :studId AND a.SUBJECT_ID = :subId AND a.ATTENDANCE_DATE = TO_DATE(:attDate, 'YYYY-MM-DD'))
                    WHEN MATCHED THEN
                        UPDATE SET a.STATUS = :status
                    WHEN NOT MATCHED THEN
                        INSERT (STUDENT_ID, SUBJECT_ID, ATTENDANCE_DATE, STATUS)
                        VALUES (:studId, :subId, TO_DATE(:attDate, 'YYYY-MM-DD'), :status)
                `, { studId: r.student_id, subId: subjectId, attDate: date, status: r.status });
            }
        } else {
            const mock = readMockDB();
            records.forEach(r => {
                const idx = mock.attendance.findIndex(a => a.student_id == r.student_id && a.subject_id == subjectId && a.attendance_date === date);
                if (idx !== -1) {
                    mock.attendance[idx].status = r.status;
                } else {
                    const nextId = mock.attendance.length ? Math.max(...mock.attendance.map(a => a.attendance_id)) + 1 : 1;
                    mock.attendance.push({
                        attendance_id: nextId,
                        student_id: Number(r.student_id),
                        subject_id: Number(subjectId),
                        attendance_date: date,
                        status: r.status
                    });
                }
            });
            writeMockDB(mock);
        }
    },

    // Teacher Marks Registry
    getMarksGrid: async (subjectId) => {
        if (mode === 'oracle') {
            return await query(`
                SELECT s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, 
                       m.INTERNAL_MARKS, m.EXTERNAL_MARKS, m.TOTAL_MARKS,
                       r.PERCENTAGE, r.GRADE
                FROM STUDENTS s
                JOIN SUBJECTS sub ON s.COURSE_ID = sub.COURSE_ID
                LEFT JOIN MARKS m ON s.STUDENT_ID = m.STUDENT_ID AND sub.SUBJECT_ID = m.SUBJECT_ID
                LEFT JOIN RESULTS r ON s.STUDENT_ID = r.STUDENT_ID AND sub.SUBJECT_ID = r.SUBJECT_ID
                WHERE sub.SUBJECT_ID = :id
                ORDER BY s.ROLL_NO
            `, { id: subjectId });
        } else {
            const mock = readMockDB();
            const subject = mock.subjects.find(sub => sub.subject_id == subjectId);
            if (!subject) return [];
            
            return mock.students.filter(s => s.course_id == subject.course_id).map(s => {
                const mark = mock.marks.find(m => m.student_id == s.student_id && m.subject_id == subjectId);
                const result = mock.results.find(r => r.student_id == s.student_id && r.subject_id == subjectId);
                return {
                    STUDENT_ID: s.student_id,
                    ROLL_NO: s.roll_no,
                    FULL_NAME: s.full_name,
                    INTERNAL_MARKS: mark ? mark.internal_marks : null,
                    EXTERNAL_MARKS: mark ? mark.external_marks : null,
                    TOTAL_MARKS: mark ? mark.total_marks : null,
                    PERCENTAGE: result ? result.percentage : null,
                    GRADE: result ? result.grade : null
                };
            });
        }
    },

    saveMarks: async (subjectId, records) => {
        records.forEach(r => {
            const internal = Number(r.internal);
            const external = Number(r.external);
            if (!Number.isFinite(internal) || !Number.isFinite(external)) {
                throw new Error("Marks must be numeric values.");
            }
            if (internal < 0 || internal > 30 || external < 0 || external > 70) {
                throw new Error("Internal marks must be 0-30 and external marks must be 0-70.");
            }
        });

        if (mode === 'oracle') {
            for (let r of records) {
                await execute(`
                    MERGE INTO MARKS m
                    USING DUAL
                    ON (m.STUDENT_ID = :studId AND m.SUBJECT_ID = :subId)
                    WHEN MATCHED THEN
                        UPDATE SET m.INTERNAL_MARKS = :intern, m.EXTERNAL_MARKS = :extern
                    WHEN NOT MATCHED THEN
                        INSERT (STUDENT_ID, SUBJECT_ID, INTERNAL_MARKS, EXTERNAL_MARKS)
                        VALUES (:studId, :subId, :intern, :extern)
                `, { studId: r.student_id, subId: subjectId, intern: r.internal, extern: r.external });
            }
        } else {
            const mock = readMockDB();
            const subject = mock.subjects.find(sub => sub.subject_id == subjectId);
            const max = subject ? subject.max_marks : 100;
            
            records.forEach(r => {
                const total = Number(r.internal) + Number(r.external);
                
                // 1. Simulated AUTO_TOTAL_MARKS_TRG & Save MARKS
                const mIdx = mock.marks.findIndex(m => m.student_id == r.student_id && m.subject_id == subjectId);
                const markObj = {
                    student_id: Number(r.student_id),
                    subject_id: Number(subjectId),
                    internal_marks: Number(r.internal),
                    external_marks: Number(r.external),
                    total_marks: total
                };
                if (mIdx !== -1) {
                    mock.marks[mIdx] = { ...mock.marks[mIdx], ...markObj };
                } else {
                    const nextId = mock.marks.length ? Math.max(...mock.marks.map(m => m.mark_id)) + 1 : 1;
                    mock.marks.push({ mark_id: nextId, ...markObj });
                }

                // 2. Simulated AUTO_GRADE_CALC_TRG & Save RESULTS
                const percent = Number(((total / max) * 100).toFixed(2));
                
                // Calculate grade
                let grade = 'F';
                if (percent >= 90) grade = 'A+';
                else if (percent >= 80) grade = 'A';
                else if (percent >= 70) grade = 'B+';
                else if (percent >= 60) grade = 'B';
                else if (percent >= 50) grade = 'C';
                else if (percent >= 40) grade = 'D';

                const resIdx = mock.results.findIndex(res => res.student_id == r.student_id && res.subject_id == subjectId);
                const resObj = {
                    student_id: Number(r.student_id),
                    subject_id: Number(subjectId),
                    percentage: percent,
                    grade
                };
                if (resIdx !== -1) {
                    mock.results[resIdx] = { ...mock.results[resIdx], ...resObj };
                } else {
                    const nextResId = mock.results.length ? Math.max(...mock.results.map(res => res.result_id)) + 1 : 1;
                    mock.results.push({ result_id: nextResId, ...resObj });
                }
            });
            writeMockDB(mock);
        }
    },

    deleteMarks: async (subjectId, studentId) => {
        if (mode === 'oracle') {
            await execute(
                `DELETE FROM MARKS WHERE STUDENT_ID = :studId AND SUBJECT_ID = :subId`,
                { studId: studentId, subId: subjectId }
            );
            await execute(
                `DELETE FROM RESULTS WHERE STUDENT_ID = :studId AND SUBJECT_ID = :subId`,
                { studId: studentId, subId: subjectId }
            );
        } else {
            const mock = readMockDB();
            mock.marks = mock.marks.filter(m => !(m.student_id == studentId && m.subject_id == subjectId));
            mock.results = mock.results.filter(r => !(r.student_id == studentId && r.subject_id == subjectId));
            mock.report_cards = mock.report_cards.filter(r => r.student_id != studentId);
            writeMockDB(mock);
        }
    },

    // Report Card compiler
    generateReportCard: async (studentId, semester) => {
        if (mode === 'oracle') {
            await execute(`BEGIN GENERATE_REPORT_CARD(:studId, :sem); END;`, { studId: studentId, sem: semester });
            
            const rcRows = await query(`
                SELECT rc.OVERALL_GRADE, rc.TOTAL_PERCENT, rc.ATTEND_PERCENT, rc.REMARKS, TO_CHAR(rc.GENERATED_DATE, 'YYYY-MM-DD') as GENERATED_DATE
                FROM REPORT_CARDS rc
                WHERE rc.STUDENT_ID = :studId AND rc.SEMESTER = :sem
            `, { studId: studentId, sem: semester });
            
            return rcRows[0];
        } else {
            const compiledRC = compileMockReportCard(studentId, semester);
            return {
                OVERALL_GRADE: compiledRC.overall_grade,
                TOTAL_PERCENT: compiledRC.total_percent,
                ATTEND_PERCENT: compiledRC.attend_percent,
                REMARKS: compiledRC.remarks,
                GENERATED_DATE: compiledRC.generated_date
            };
        }
    },

    getReportCardDetails: async (studentId, semester) => {
        if (mode === 'oracle') {
            const studentDetails = await query(`
                SELECT s.FULL_NAME, s.ROLL_NO, s.SEMESTER, c.COURSE_NAME
                FROM STUDENTS s
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                WHERE s.STUDENT_ID = :id
            `, { id: studentId });

            const grades = await query(`
                SELECT sub.SUBJECT_NAME, sub.MAX_MARKS, 
                       m.INTERNAL_MARKS, m.EXTERNAL_MARKS, m.TOTAL_MARKS,
                       r.PERCENTAGE, r.GRADE
                FROM SUBJECTS sub
                LEFT JOIN MARKS m ON m.STUDENT_ID = :studId AND sub.SUBJECT_ID = m.SUBJECT_ID
                LEFT JOIN RESULTS r ON r.STUDENT_ID = :studId AND sub.SUBJECT_ID = r.SUBJECT_ID
                WHERE sub.COURSE_ID = (SELECT COURSE_ID FROM STUDENTS WHERE STUDENT_ID = :studId)
            `, { studId: studentId });

            const rcSummary = await query(`
                SELECT OVERALL_GRADE, TOTAL_PERCENT, ATTEND_PERCENT, REMARKS, TO_CHAR(GENERATED_DATE, 'YYYY-MM-DD') as GENERATED_DATE
                FROM REPORT_CARDS
                WHERE STUDENT_ID = :studId AND SEMESTER = :sem
            `, { studId: studentId, sem: semester });

            return {
                student: studentDetails[0],
                grades,
                summary: rcSummary[0] || null
            };
        } else {
            const mock = readMockDB();
            const student = mock.students.find(s => s.student_id == studentId);
            if (!student) return null;

            const course = mock.courses.find(c => c.course_id == student.course_id);
            const grades = mock.subjects.filter(sub => sub.course_id == student.course_id).map(sub => {
                const mark = mock.marks.find(m => m.student_id == studentId && m.subject_id == sub.subject_id);
                const res = mock.results.find(r => r.student_id == studentId && r.subject_id == sub.subject_id);
                return {
                    SUBJECT_NAME: sub.subject_name,
                    MAX_MARKS: sub.max_marks,
                    INTERNAL_MARKS: mark ? mark.internal_marks : null,
                    EXTERNAL_MARKS: mark ? mark.external_marks : null,
                    TOTAL_MARKS: mark ? mark.total_marks : null,
                    PERCENTAGE: res ? res.percentage : null,
                    GRADE: res ? res.grade : null
                };
            });

            const rc = mock.report_cards.find(r => r.student_id == studentId && r.semester == semester);

            return {
                student: {
                    FULL_NAME: student.full_name,
                    ROLL_NO: student.roll_no,
                    SEMESTER: student.semester,
                    COURSE_NAME: course ? course.course_name : 'N/A'
                },
                grades,
                summary: rc ? {
                    OVERALL_GRADE: rc.overall_grade,
                    TOTAL_PERCENT: rc.total_percent,
                    ATTEND_PERCENT: rc.attend_percent,
                    REMARKS: rc.remarks,
                    GENERATED_DATE: rc.generated_date
                } : null
            };
        }
    },

    // Audit Log visualizer
    getAuditLogs: async () => {
        if (mode === 'oracle') {
            return await query(`
                SELECT AUDIT_ID, STUDENT_ID, ACTION, OLD_NAME, NEW_NAME, CHANGED_BY,
                       TO_CHAR(CHANGED_DATE, 'YYYY-MM-DD HH24:MI:SS') as CHANGED_DATE
                FROM STUDENTS_AUDIT
                ORDER BY AUDIT_ID DESC
            `);
        } else {
            const mock = readMockDB();
            return [...mock.audits].reverse().map(a => ({
                AUDIT_ID: a.audit_id,
                STUDENT_ID: a.student_id,
                ACTION: a.action,
                OLD_NAME: a.old_name,
                NEW_NAME: a.new_name,
                CHANGED_BY: a.changed_by,
                CHANGED_DATE: a.changed_date
            }));
        }
    },

    getAttendanceReport: async (filters = {}) => {
        const params = {
            courseId: filters.courseId ? Number(filters.courseId) : null,
            semester: filters.semester ? Number(filters.semester) : null,
            month: filters.month || null
        };

        if (mode === 'oracle') {
            return await query(`
                SELECT s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, c.COURSE_NAME, s.SEMESTER,
                       sub.SUBJECT_NAME,
                       COUNT(*) AS TOTAL_CLASSES,
                       COUNT(CASE WHEN a.STATUS = 'Present' THEN 1 END) AS PRESENT_CLASSES,
                       COUNT(CASE WHEN a.STATUS = 'Absent' THEN 1 END) AS ABSENT_CLASSES,
                       ROUND((COUNT(CASE WHEN a.STATUS = 'Present' THEN 1 END) / COUNT(*)) * 100, 2) AS ATTENDANCE_PERCENT
                FROM ATTENDANCE a
                JOIN STUDENTS s ON a.STUDENT_ID = s.STUDENT_ID
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                JOIN SUBJECTS sub ON a.SUBJECT_ID = sub.SUBJECT_ID
                WHERE (:courseId IS NULL OR c.COURSE_ID = :courseId)
                  AND (:semester IS NULL OR s.SEMESTER = :semester)
                  AND (:month IS NULL OR TO_CHAR(a.ATTENDANCE_DATE, 'YYYY-MM') = :month)
                GROUP BY s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, c.COURSE_NAME, s.SEMESTER, sub.SUBJECT_NAME
                ORDER BY s.ROLL_NO, sub.SUBJECT_NAME
            `, params);
        }

        const mock = readMockDB();
        const grouped = new Map();

        mock.attendance.forEach(row => {
            const student = mock.students.find(s => s.student_id == row.student_id);
            if (!student) return;
            const course = mock.courses.find(c => c.course_id == student.course_id);
            const subject = mock.subjects.find(sub => sub.subject_id == row.subject_id);

            if (params.courseId && student.course_id != params.courseId) return;
            if (params.semester && student.semester != params.semester) return;
            if (params.month && !String(row.attendance_date).startsWith(params.month)) return;

            const key = `${student.student_id}:${row.subject_id}`;
            if (!grouped.has(key)) {
                grouped.set(key, {
                    STUDENT_ID: student.student_id,
                    ROLL_NO: student.roll_no,
                    FULL_NAME: student.full_name,
                    COURSE_NAME: course ? course.course_name : 'N/A',
                    SEMESTER: student.semester,
                    SUBJECT_NAME: subject ? subject.subject_name : 'N/A',
                    TOTAL_CLASSES: 0,
                    PRESENT_CLASSES: 0,
                    ABSENT_CLASSES: 0,
                    ATTENDANCE_PERCENT: 0
                });
            }

            const item = grouped.get(key);
            item.TOTAL_CLASSES += 1;
            if (row.status === 'Present') item.PRESENT_CLASSES += 1;
            if (row.status === 'Absent') item.ABSENT_CLASSES += 1;
            item.ATTENDANCE_PERCENT = calculatePercentage(item.PRESENT_CLASSES, item.TOTAL_CLASSES);
        });

        return Array.from(grouped.values()).sort((a, b) =>
            a.ROLL_NO.localeCompare(b.ROLL_NO) || a.SUBJECT_NAME.localeCompare(b.SUBJECT_NAME)
        );
    },

    getResultReport: async (filters = {}) => {
        const params = {
            courseId: filters.courseId ? Number(filters.courseId) : null,
            semester: filters.semester ? Number(filters.semester) : null,
            grade: filters.grade || null
        };

        if (mode === 'oracle') {
            return await query(`
                SELECT s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, c.COURSE_NAME, s.SEMESTER,
                       sub.SUBJECT_NAME, m.INTERNAL_MARKS, m.EXTERNAL_MARKS, m.TOTAL_MARKS,
                       r.PERCENTAGE, r.GRADE
                FROM RESULTS r
                JOIN STUDENTS s ON r.STUDENT_ID = s.STUDENT_ID
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                JOIN SUBJECTS sub ON r.SUBJECT_ID = sub.SUBJECT_ID
                JOIN MARKS m ON m.STUDENT_ID = r.STUDENT_ID AND m.SUBJECT_ID = r.SUBJECT_ID
                WHERE (:courseId IS NULL OR c.COURSE_ID = :courseId)
                  AND (:semester IS NULL OR s.SEMESTER = :semester)
                  AND (:grade IS NULL OR r.GRADE = :grade)
                ORDER BY s.ROLL_NO, sub.SUBJECT_NAME
            `, params);
        }

        const mock = readMockDB();
        return mock.results.map(result => {
            const student = mock.students.find(s => s.student_id == result.student_id);
            const subject = mock.subjects.find(sub => sub.subject_id == result.subject_id);
            const course = student ? mock.courses.find(c => c.course_id == student.course_id) : null;
            const mark = mock.marks.find(m => m.student_id == result.student_id && m.subject_id == result.subject_id);
            if (!student || !subject || !mark) return null;
            if (params.courseId && student.course_id != params.courseId) return null;
            if (params.semester && student.semester != params.semester) return null;
            if (params.grade && result.grade !== params.grade) return null;

            return {
                STUDENT_ID: student.student_id,
                ROLL_NO: student.roll_no,
                FULL_NAME: student.full_name,
                COURSE_NAME: course ? course.course_name : 'N/A',
                SEMESTER: student.semester,
                SUBJECT_NAME: subject.subject_name,
                INTERNAL_MARKS: mark.internal_marks,
                EXTERNAL_MARKS: mark.external_marks,
                TOTAL_MARKS: mark.total_marks,
                PERCENTAGE: result.percentage,
                GRADE: result.grade
            };
        }).filter(Boolean).sort((a, b) =>
            a.ROLL_NO.localeCompare(b.ROLL_NO) || a.SUBJECT_NAME.localeCompare(b.SUBJECT_NAME)
        );
    },

    // Dashboards Aggregations
    getAdminStats: async () => {
        if (mode === 'oracle') {
            const studCnt = await query('SELECT COUNT(*) as COUNT FROM STUDENTS');
            const teachCnt = await query('SELECT COUNT(*) as COUNT FROM TEACHERS');
            const avgPct = await query('SELECT ROUND(AVG(PERCENTAGE), 2) as AVG FROM RESULTS');
            const attendRate = await query(`
                SELECT ROUND((COUNT(CASE WHEN STATUS = 'Present' THEN 1 END) / COUNT(*)) * 100, 2) as RATE 
                FROM ATTENDANCE
            `);
            const recentAct = await query(`
                SELECT * FROM (
                    SELECT 'Student ' || OLD_NAME || ' was ' || ACTION || 'd by ' || CHANGED_BY as LOG_MSG, CHANGED_DATE
                    FROM STUDENTS_AUDIT
                    ORDER BY CHANGED_DATE DESC
                ) WHERE ROWNUM <= 5
            `);

            return {
                studentsCount: studCnt[0].COUNT,
                teachersCount: teachCnt[0].COUNT,
                classAverage: avgPct[0].AVG || 0,
                attendanceRate: attendRate[0].RATE || 100,
                activities: recentAct.map(ra => ({ log: ra.LOG_MSG, time: ra.CHANGED_DATE }))
            };
        } else {
            const mock = readMockDB();
            const studCnt = mock.students.length;
            const teachCnt = mock.teachers.length;
            
            const totalRes = mock.results.length;
            const avgPct = totalRes > 0 ? Number((mock.results.reduce((s, r) => s + r.percentage, 0) / totalRes).toFixed(2)) : 0;
            
            const totalAtt = mock.attendance.length;
            const presentAtt = mock.attendance.filter(a => a.status === 'Present').length;
            const attendRate = totalAtt > 0 ? Number(((presentAtt / totalAtt) * 100).toFixed(2)) : 100;

            const activities = [...mock.audits].reverse().slice(0, 5).map(a => ({
                log: `Student ${a.old_name} was ${a.action}d by ${a.changed_by}`,
                time: a.changed_date
            }));

            return {
                studentsCount: studCnt,
                teachersCount: teachCnt,
                classAverage: avgPct,
                attendanceRate: attendRate,
                activities
            };
        }
    },

    getTeacherStats: async (teacherId) => {
        if (mode === 'oracle') {
            const dept = await query('SELECT DEPARTMENT_ID FROM TEACHERS WHERE TEACHER_ID = :id', { id: teacherId });
            const deptId = dept[0]?.DEPARTMENT_ID;

            const classCnt = await query('SELECT COUNT(*) as COUNT FROM COURSES WHERE DEPARTMENT_ID = :deptId', { deptId });
            const studCnt = await query(`
                SELECT COUNT(*) as COUNT 
                FROM STUDENTS s
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                WHERE c.DEPARTMENT_ID = :deptId
            `, { deptId });

            const results = await query(`
                SELECT s.SUBJECT_NAME, ROUND(AVG(r.PERCENTAGE), 2) as AVG_SCORE
                FROM RESULTS r
                JOIN SUBJECTS s ON r.SUBJECT_ID = s.SUBJECT_ID
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                WHERE c.DEPARTMENT_ID = :deptId
                GROUP BY s.SUBJECT_NAME
            `, { deptId });

            return {
                classesCount: classCnt[0].COUNT,
                studentsCount: studCnt[0].COUNT,
                performance: results
            };
        } else {
            const mock = readMockDB();
            const teacher = mock.teachers.find(t => t.teacher_id == teacherId);
            const deptId = teacher ? teacher.department_id : 0;

            const teacherCourses = mock.courses.filter(c => c.department_id == deptId);
            const courseIds = teacherCourses.map(c => c.course_id);

            const classesCount = teacherCourses.length;
            const studentsCount = mock.students.filter(s => courseIds.includes(s.course_id)).length;

            // Group performance averages by subjects
            const performance = mock.subjects.filter(sub => courseIds.includes(sub.course_id)).map(sub => {
                const subResults = mock.results.filter(r => r.subject_id == sub.subject_id);
                const avg = subResults.length ? Number((subResults.reduce((s, r) => s + r.percentage, 0) / subResults.length).toFixed(2)) : 0;
                return {
                    SUBJECT_NAME: sub.subject_name,
                    AVG_SCORE: avg
                };
            });

            return { classesCount, studentsCount, performance };
        }
    },

    getStudentStats: async (studentId) => {
        if (mode === 'oracle') {
            // Profile & overall stats
            const profile = await query(`
                SELECT s.FULL_NAME, s.ROLL_NO, s.SEMESTER, s.EMAIL, s.PHONE, s.ADDRESS, 
                       TO_CHAR(s.DOB, 'YYYY-MM-DD') as DOB, c.COURSE_NAME
                FROM STUDENTS s
                JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID
                WHERE s.STUDENT_ID = :id
            `, { id: studentId });

            // Grade Summary (Subjects Results)
            const results = await query(`
                SELECT sub.SUBJECT_NAME, r.PERCENTAGE, r.GRADE
                FROM RESULTS r
                JOIN SUBJECTS sub ON r.SUBJECT_ID = sub.SUBJECT_ID
                WHERE r.STUDENT_ID = :id
            `, { id: studentId });

            // Attendance Count
            const totalAtt = await query('SELECT COUNT(*) as COUNT FROM ATTENDANCE WHERE STUDENT_ID = :id', { id: studentId });
            const presentAtt = await query("SELECT COUNT(*) as COUNT FROM ATTENDANCE WHERE STUDENT_ID = :id AND STATUS = 'Present'", { id: studentId });
            
            const totalDays = totalAtt[0].COUNT;
            const presentDays = presentAtt[0].COUNT;
            const attendRate = totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(2)) : 100;

            const semRc = await query('SELECT OVERALL_GRADE, TOTAL_PERCENT FROM REPORT_CARDS WHERE STUDENT_ID = :id', { id: studentId });

            return {
                profile: profile[0],
                grades: results,
                attendancePercent: attendRate,
                attendancePresent: presentDays,
                attendanceTotal: totalDays,
                reportCardSummary: semRc[0] || null
            };
        } else {
            const mock = readMockDB();
            const student = mock.students.find(s => s.student_id == studentId);
            if (!student) return null;

            const course = mock.courses.find(c => c.course_id == student.course_id);
            const grades = mock.results.filter(r => r.student_id == studentId).map(r => {
                const sub = mock.subjects.find(subject => subject.subject_id == r.subject_id);
                return {
                    SUBJECT_NAME: sub ? sub.subject_name : 'N/A',
                    PERCENTAGE: r.percentage,
                    GRADE: r.grade
                };
            });

            const totalDays = mock.attendance.filter(a => a.student_id == studentId).length;
            const presentDays = mock.attendance.filter(a => a.student_id == studentId && a.status === 'Present').length;
            const attendancePercent = totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(2)) : 100;

            const rc = mock.report_cards.find(r => r.student_id == studentId && r.semester == student.semester);

            return {
                profile: {
                    FULL_NAME: student.full_name,
                    ROLL_NO: student.roll_no,
                    SEMESTER: student.semester,
                    EMAIL: student.email,
                    PHONE: student.phone,
                    ADDRESS: student.address,
                    DOB: student.dob,
                    COURSE_NAME: course ? course.course_name : 'N/A'
                },
                grades,
                attendancePercent,
                attendancePresent: presentDays,
                attendanceTotal: totalDays,
                reportCardSummary: rc ? {
                    OVERALL_GRADE: rc.overall_grade,
                    TOTAL_PERCENT: rc.total_percent
                } : null
            };
        }
    }
};

module.exports = {
    connect,
    query,
    execute,
    dbRepo
};
