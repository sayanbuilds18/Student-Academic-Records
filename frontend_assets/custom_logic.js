// ==========================================
// Student Management System JS Engine
// Custom Logic, Mock DB, and PL/SQL Emulator
// ==========================================

// --- 1. MOCK DATABASE INITIAL SEEDING ---
const SEED_DATA = {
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
    students: [
        { student_id: 1, roll_no: "CSE-2024-001", full_name: "Aarav Sharma", course_id: 1, semester: 4 },
        { student_id: 2, roll_no: "CSE-2024-002", full_name: "Aditi Verma", course_id: 1, semester: 4 },
        { student_id: 3, roll_no: "CSE-2024-003", full_name: "Rohan Gupta", course_id: 1, semester: 4 },
        { student_id: 4, roll_no: "ECE-2024-001", full_name: "Neha Iyer", course_id: 2, semester: 4 },
        { student_id: 5, roll_no: "ECE-2024-002", full_name: "Kabir Malhotra", course_id: 2, semester: 4 }
    ],
    attendance: [
        { attendance_id: 1, student_id: 1, subject_id: 1, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 2, student_id: 1, subject_id: 2, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 3, student_id: 1, subject_id: 3, attendance_date: "2026-06-10", status: "Absent" },
        { attendance_id: 4, student_id: 1, subject_id: 4, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 5, student_id: 2, subject_id: 1, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 6, student_id: 2, subject_id: 2, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 7, student_id: 2, subject_id: 3, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 8, student_id: 2, subject_id: 4, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 9, student_id: 3, subject_id: 1, attendance_date: "2026-06-10", status: "Absent" },
        { attendance_id: 10, student_id: 3, subject_id: 2, attendance_date: "2026-06-10", status: "Absent" },
        { attendance_id: 11, student_id: 3, subject_id: 3, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 12, student_id: 3, subject_id: 4, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 13, student_id: 4, subject_id: 5, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 14, student_id: 4, subject_id: 6, attendance_date: "2026-06-10", status: "Present" },
        { attendance_id: 15, student_id: 4, subject_id: 7, attendance_date: "2026-06-10", status: "Present" }
    ],
    marks: [
        { mark_id: 1, student_id: 1, subject_id: 1, obtained_marks: 92 },
        { mark_id: 2, student_id: 1, subject_id: 2, obtained_marks: 85 },
        { mark_id: 3, student_id: 1, subject_id: 3, obtained_marks: 78 },
        { mark_id: 4, student_id: 1, subject_id: 4, obtained_marks: 88 },
        { mark_id: 5, student_id: 2, subject_id: 1, obtained_marks: 95 },
        { mark_id: 6, student_id: 2, subject_id: 2, obtained_marks: 98 },
        { mark_id: 7, student_id: 2, subject_id: 3, obtained_marks: 91 },
        { mark_id: 8, student_id: 2, subject_id: 4, obtained_marks: 94 },
        { mark_id: 9, student_id: 3, subject_id: 1, obtained_marks: 45 },
        { mark_id: 10, student_id: 3, subject_id: 2, obtained_marks: 72 },
        { mark_id: 11, student_id: 3, subject_id: 3, obtained_marks: 60 },
        { mark_id: 12, student_id: 3, subject_id: 4, obtained_marks: 81 },
        { mark_id: 13, student_id: 4, subject_id: 5, obtained_marks: 87 },
        { mark_id: 14, student_id: 4, subject_id: 6, obtained_marks: 76 },
        { mark_id: 15, student_id: 4, subject_id: 7, obtained_marks: 93 }
    ],
    results: [],
    report_cards: []
};

// Global DB State
let db = {};

// Load Database from LocalStorage or Seed it
function initDB(reset = false) {
    if (reset || !localStorage.getItem('sms_db')) {
        db = JSON.parse(JSON.stringify(SEED_DATA));
        localStorage.setItem('sms_db', JSON.stringify(db));
        
        // Execute triggers for initial seeded marks
        db.marks.forEach(m => autoGradeTrigger(m.student_id, m.subject_id, m.obtained_marks, false));
        
        // Execute procedures to generate initial seeded report cards
        [1, 2, 3, 4].forEach(sid => generateReportCard(sid, 4, false));
        
        saveDB();
    } else {
        db = JSON.parse(localStorage.getItem('sms_db'));
    }
}

function saveDB() {
    localStorage.setItem('sms_db', JSON.stringify(db));
}

// --- 2. PL/SQL ENGINE EMULATION ---

// PL/SQL Function: CALCULATE_GRADE
function calculateGrade(percentage) {
    if (percentage >= 90) return 'A';
    else if (percentage >= 80) return 'B';
    else if (percentage >= 70) return 'C';
    else return 'F';
}

// PL/SQL Trigger: AUTO_GRADE_TRIGGER
// Fires on MARKS insert/update, modifies RESULTS table
function autoGradeTrigger(studentId, subjectId, obtainedMarks, shouldSave = true) {
    const subject = db.subjects.find(s => s.subject_id == subjectId);
    if (!subject) return;
    
    const maxMarks = subject.max_marks;
    const percentage = Number(((obtainedMarks / maxMarks) * 100).toFixed(2));
    const grade = calculateGrade(percentage);
    
    // Find matching result or insert
    const resultIdx = db.results.findIndex(r => r.student_id == studentId && r.subject_id == subjectId);
    if (resultIdx !== -1) {
        db.results[resultIdx].percentage = percentage;
        db.results[resultIdx].grade = grade;
    } else {
        const result_id = db.results.length ? Math.max(...db.results.map(r => r.result_id)) + 1 : 1;
        db.results.push({
            result_id,
            student_id: Number(studentId),
            subject_id: Number(subjectId),
            percentage,
            grade
        });
    }
    
    if (shouldSave) {
        saveDB();
    }
    return { percentage, grade };
}

// PL/SQL Procedure: GENERATE_REPORT_CARD
// Uses Cursor emulation to sum up subject results and insert to REPORT_CARDS
function generateReportCard(studentId, semester, shouldSave = true) {
    // 1. Emulate Cursor: SELECT results joined with subjects and marks
    const studentResults = db.results.filter(r => r.student_id == studentId);
    
    let totalMax = 0;
    let totalObtained = 0;
    
    // Loop through the "cursor" records
    studentResults.forEach(r => {
        const subject = db.subjects.find(s => s.subject_id == r.subject_id);
        const mark = db.marks.find(m => m.student_id == studentId && m.subject_id == r.subject_id);
        if (subject && mark) {
            totalMax += subject.max_marks;
            totalObtained += mark.obtained_marks;
        }
    });
    
    const overallPercent = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
    const overallGrade = calculateGrade(overallPercent);
    
    // 2. Emulate Upsert into REPORT_CARDS table (MERGE statement)
    const rcIdx = db.report_cards.findIndex(rc => rc.student_id == studentId && rc.semester == semester);
    const reportCardObj = {
        student_id: Number(studentId),
        semester: Number(semester),
        overall_grade: overallGrade,
        total_percent: overallPercent,
        generated_date: new Date().toLocaleDateString()
    };
    
    if (rcIdx !== -1) {
        db.report_cards[rcIdx] = {
            ...db.report_cards[rcIdx],
            ...reportCardObj
        };
    } else {
        const rc_id = db.report_cards.length ? Math.max(...db.report_cards.map(rc => rc.report_card_id)) + 1 : 1;
        db.report_cards.push({
            report_card_id: rc_id,
            ...reportCardObj
        });
    }
    
    if (shouldSave) {
        saveDB();
    }
    return db.report_cards.find(rc => rc.student_id == studentId && rc.semester == semester);
}

// --- 3. UI TAB AND VIEW CONTROLLER ---
document.addEventListener('DOMContentLoaded', () => {
    initDB();
    setupNavigation();
    renderDashboard();
    
    // Bind Event Listeners for Forms
    document.getElementById('add-student-form').addEventListener('submit', handleAddStudent);
    document.getElementById('marks-selector-form').addEventListener('submit', loadMarksGrid);
    document.getElementById('save-marks-btn').addEventListener('click', handleSaveMarks);
    document.getElementById('attendance-selector-form').addEventListener('submit', loadAttendanceGrid);
    document.getElementById('save-attendance-btn').addEventListener('click', handleSaveAttendance);
    document.getElementById('rc-selector-form').addEventListener('submit', handleViewReportCard);
    
    // Database inspector tab selectors
    document.querySelectorAll('.db-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.db-tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderTableData(e.target.dataset.table);
        });
    });
});

function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-item-btn');
    const sections = document.querySelectorAll('.view-section');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetView = btn.dataset.view;
            
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            sections.forEach(sec => {
                sec.classList.remove('active');
                if (sec.id === `${targetView}-view`) {
                    sec.classList.add('active');
                }
            });
            
            // Route dashboard/management render
            if (targetView === 'dashboard') renderDashboard();
            else if (targetView === 'students') renderStudentsList();
            else if (targetView === 'subjects') renderSubjectsList();
            else if (targetView === 'attendance') prepareAttendanceFilters();
            else if (targetView === 'marks') prepareMarksFilters();
            else if (targetView === 'reportcard') prepareReportCardFilters();
            else if (targetView === 'inspector') {
                const activeTab = document.querySelector('.db-tab-btn.active');
                renderTableData(activeTab ? activeTab.dataset.table : 'STUDENTS');
            }
            
            // Render default SQL for navigation
            showSQLForView(targetView);
        });
    });
}

// --- 4. RENDER PROCEDURES ---

// Render: DASHBOARD
function renderDashboard() {
    const totalStudents = db.students.length;
    const totalCourses = db.courses.length;
    const totalSubjects = db.subjects.length;
    
    // Calculate overall average GPA / Percentage
    const totalResults = db.results.length;
    const avgPercentage = totalResults > 0 
        ? (db.results.reduce((sum, r) => sum + r.percentage, 0) / totalResults).toFixed(1)
        : 0;
        
    // Calculate Attendance Rate
    const totalAttendance = db.attendance.length;
    const presentCount = db.attendance.filter(a => a.status === 'Present').length;
    const attendanceRate = totalAttendance > 0 
        ? Math.round((presentCount / totalAttendance) * 100) 
        : 100;
        
    // Bind stats to HTML
    document.getElementById('stat-students').innerText = totalStudents;
    document.getElementById('stat-courses').innerText = totalCourses;
    document.getElementById('stat-percentage').innerText = avgPercentage + "%";
    document.getElementById('stat-attendance').innerText = attendanceRate + "%";
    
    // Render dynamic grade distribution bar chart (A, B, C, F)
    const grades = db.results.map(r => r.grade);
    const distributions = {
        'A': grades.filter(g => g === 'A').length,
        'B': grades.filter(g => g === 'B').length,
        'C': grades.filter(g => g === 'C').length,
        'F': grades.filter(g => g === 'F').length
    };
    
    const maxVal = Math.max(...Object.values(distributions), 1);
    
    const chartBars = document.getElementById('grade-chart-bars');
    chartBars.innerHTML = '';
    
    Object.keys(distributions).forEach(grade => {
        const count = distributions[grade];
        const pctHeight = (count / maxVal) * 100;
        
        chartBars.innerHTML += `
            <div class="chart-bar-wrapper">
                <div class="chart-bar" style="height: ${pctHeight}%; min-height: 10px;">
                    <span class="chart-bar-value">${count}</span>
                </div>
                <span class="chart-bar-label">Grade ${grade}</span>
            </div>
        `;
    });
    
    // Render Circular Attendance chart
    const circle = document.getElementById('attendance-circle-fill');
    const offset = 283 - (283 * attendanceRate / 100);
    circle.style.strokeDashoffset = offset;
    
    // Update Recent Activities
    const recentList = document.getElementById('recent-activity-list');
    recentList.innerHTML = '';
    
    const recentStudents = [...db.students].reverse().slice(0, 3);
    if (recentStudents.length === 0) {
        recentList.innerHTML = `<li style="color: var(--text-muted); font-size: 0.9rem;">No recent activities logged.</li>`;
    } else {
        recentStudents.forEach(st => {
            const course = db.courses.find(c => c.course_id == st.course_id);
            recentList.innerHTML += `
                <li style="margin-bottom: 12px; font-size: 0.9rem; list-style-type: none; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-user-plus" style="color: var(--color-primary);"></i>
                    <span>Student <strong>${st.full_name}</strong> (${st.roll_no}) enrolled in ${course ? course.course_name : 'N/A'}.</span>
                </li>
            `;
        });
    }
}

// Render: STUDENTS
function renderStudentsList() {
    // Populate Department / Course select dropdown inside Form
    const courseSelect = document.getElementById('student-course-select');
    courseSelect.innerHTML = '';
    db.courses.forEach(c => {
        courseSelect.innerHTML += `<option value="${c.course_id}">${c.course_name}</option>`;
    });
    
    const tableBody = document.getElementById('students-table-body');
    tableBody.innerHTML = '';
    
    db.students.forEach(st => {
        const course = db.courses.find(c => c.course_id == st.course_id);
        tableBody.innerHTML += `
            <tr>
                <td><strong>${st.roll_no}</strong></td>
                <td>${st.full_name}</td>
                <td>${course ? course.course_name : 'N/A'}</td>
                <td>Semester ${st.semester}</td>
                <td>
                    <button class="btn btn-danger btn-sm btn-icon-only" onclick="deleteStudent(${st.student_id})">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

function handleAddStudent(e) {
    e.preventDefault();
    const fullName = document.getElementById('student-name-input').value.trim();
    const rollNo = document.getElementById('student-roll-input').value.trim();
    const courseId = Number(document.getElementById('student-course-select').value);
    const semester = Number(document.getElementById('student-semester-select').value);
    
    if (!fullName || !rollNo) {
        showToast("Full Name and Roll Number are required!", "danger");
        return;
    }
    
    // Check duplicates
    if (db.students.some(s => s.roll_no.toLowerCase() === rollNo.toLowerCase())) {
        showToast("Roll number already exists in DB (Unique Constraint Violation)!", "danger");
        return;
    }
    
    const student_id = db.students.length ? Math.max(...db.students.map(s => s.student_id)) + 1 : 1;
    const newStudent = { student_id, roll_no: rollNo, full_name: fullName, course_id: courseId, semester };
    
    db.students.push(newStudent);
    saveDB();
    
    // Log executing SQL statement in code box
    const sql = `-- Inserting into STUDENTS table\nINSERT INTO STUDENTS (ROLL_NO, FULL_NAME, COURSE_ID, SEMESTER)\nVALUES ('${rollNo}', '${fullName}', ${courseId}, ${semester});\nCOMMIT;`;
    showSQLCode(sql);
    
    showToast(`Student ${fullName} registered successfully!`, "success");
    document.getElementById('add-student-form').reset();
    renderStudentsList();
}

function deleteStudent(studentId) {
    const student = db.students.find(s => s.student_id == studentId);
    if (!student) return;
    
    const confirmDelete = window.confirm(`Are you sure you want to delete ${student.full_name}? This will delete all attendance, marks, and result records (Cascading Delete).`);
    if (!confirmDelete) return;
    
    // Cascade delete
    db.students = db.students.filter(s => s.student_id != studentId);
    db.attendance = db.attendance.filter(a => a.student_id != studentId);
    db.marks = db.marks.filter(m => m.student_id != studentId);
    db.results = db.results.filter(r => r.student_id != studentId);
    db.report_cards = db.report_cards.filter(rc => rc.student_id != studentId);
    
    saveDB();
    
    // Log executing SQL
    const sql = `-- Deleting student cascades rows from results, marks, attendance, and report_cards\nDELETE FROM STUDENTS WHERE STUDENT_ID = ${studentId};\nCOMMIT;`;
    showSQLCode(sql);
    
    showToast("Student and associated data deleted.", "warning");
    renderStudentsList();
}

// Render: SUBJECTS
function renderSubjectsList() {
    const listDiv = document.getElementById('subjects-list');
    listDiv.innerHTML = '';
    
    db.courses.forEach(course => {
        const subjects = db.subjects.filter(s => s.course_id == course.course_id);
        let subjectsHTML = '';
        
        if (subjects.length === 0) {
            subjectsHTML = `<p style="color: var(--text-muted); font-size: 0.9rem;">No subjects registered under this course.</p>`;
        } else {
            subjectsHTML = `
                <table style="margin-top: 10px;">
                    <thead>
                        <tr>
                            <th>Subject ID</th>
                            <th>Subject Name</th>
                            <th>Max Marks</th>
                            <th>Passing Marks</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${subjects.map(s => `
                            <tr>
                                <td>#SUBJ-${s.subject_id}</td>
                                <td><strong>${s.subject_name}</strong></td>
                                <td>${s.max_marks}</td>
                                <td>${s.passing_marks}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
        
        listDiv.innerHTML += `
            <div class="glass-card" style="padding: 24px; margin-bottom: 24px;">
                <h3 style="color: var(--color-primary); font-size: 1.2rem; margin-bottom: 8px;">${course.course_name}</h3>
                ${subjectsHTML}
            </div>
        `;
    });
}

// Render: ATTENDANCE ENTRY
function prepareAttendanceFilters() {
    const subSelect = document.getElementById('attendance-subject-select');
    subSelect.innerHTML = '';
    db.subjects.forEach(s => {
        subSelect.innerHTML += `<option value="${s.subject_id}">${s.subject_name}</option>`;
    });
    
    // Set default date
    document.getElementById('attendance-date-input').value = new Date().toISOString().substring(0, 10);
    document.getElementById('attendance-grid-container').style.display = 'none';
}

function loadAttendanceGrid(e) {
    e.preventDefault();
    const subjectId = Number(document.getElementById('attendance-subject-select').value);
    const date = document.getElementById('attendance-date-input').value;
    
    const subject = db.subjects.find(s => s.subject_id == subjectId);
    if (!subject) return;
    
    // Get students matching the course
    const courseStudents = db.students.filter(s => s.course_id == subject.course_id);
    
    const gridBody = document.getElementById('attendance-grid-body');
    gridBody.innerHTML = '';
    
    if (courseStudents.length === 0) {
        gridBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No students enrolled in this subject's course.</td></tr>`;
        document.getElementById('save-attendance-btn').style.display = 'none';
    } else {
        courseStudents.forEach(st => {
            // Check if record exists
            const record = db.attendance.find(a => a.student_id == st.student_id && a.subject_id == subjectId && a.attendance_date === date);
            const status = record ? record.status : 'Present';
            
            gridBody.innerHTML += `
                <tr data-student-id="${st.student_id}">
                    <td><strong>${st.roll_no}</strong></td>
                    <td>${st.full_name}</td>
                    <td>Semester ${st.semester}</td>
                    <td>
                        <select class="attendance-select">
                            <option value="Present" ${status === 'Present' ? 'selected' : ''}>Present</option>
                            <option value="Absent" ${status === 'Absent' ? 'selected' : ''}>Absent</option>
                        </select>
                    </td>
                </tr>
            `;
        });
        document.getElementById('save-attendance-btn').style.display = 'inline-flex';
    }
    
    // Log SELECT Query
    const sql = `-- Fetching students matching course for chosen subject and their attendance status\nSELECT s.ROLL_NO, s.FULL_NAME, a.STATUS\nFROM STUDENTS s\nLEFT JOIN ATTENDANCE a ON s.STUDENT_ID = a.STUDENT_ID\n  AND a.SUBJECT_ID = ${subjectId} AND a.ATTENDANCE_DATE = TO_DATE('${date}', 'YYYY-MM-DD')\nWHERE s.COURSE_ID = ${subject.course_id};`;
    showSQLCode(sql);
    
    document.getElementById('attendance-grid-container').style.display = 'block';
}

function handleSaveAttendance() {
    const subjectId = Number(document.getElementById('attendance-subject-select').value);
    const date = document.getElementById('attendance-date-input').value;
    const rows = document.querySelectorAll('#attendance-grid-body tr');
    
    let count = 0;
    let sqlDML = `-- Bulk attendance upsert (MERGE statements)\n`;
    
    rows.forEach(row => {
        const studentId = Number(row.dataset.studentId);
        if (!studentId) return;
        
        const status = row.querySelector('.attendance-select').value;
        
        // Find existing attendance
        const attIdx = db.attendance.findIndex(a => a.student_id == studentId && a.subject_id == subjectId && a.attendance_date === date);
        if (attIdx !== -1) {
            db.attendance[attIdx].status = status;
        } else {
            const att_id = db.attendance.length ? Math.max(...db.attendance.map(a => a.attendance_id)) + 1 : 1;
            db.attendance.push({ attendance_id: att_id, student_id: studentId, subject_id: subjectId, attendance_date: date, status });
        }
        
        sqlDML += `MERGE INTO ATTENDANCE a USING DUAL ON (a.STUDENT_ID = ${studentId} AND a.SUBJECT_ID = ${subjectId} AND a.ATTENDANCE_DATE = TO_DATE('${date}', 'YYYY-MM-DD'))\n  WHEN MATCHED THEN UPDATE SET a.STATUS = '${status}'\n  WHEN NOT MATCHED THEN INSERT (STUDENT_ID, SUBJECT_ID, ATTENDANCE_DATE, STATUS) VALUES (${studentId}, ${subjectId}, TO_DATE('${date}', 'YYYY-MM-DD'), '${status}');\n`;
        count++;
    });
    
    saveDB();
    showSQLCode(sqlDML + `COMMIT;`);
    showToast(`Successfully saved attendance for ${count} students.`, "success");
}

// Render: MARKS ENTRY
function prepareMarksFilters() {
    const subSelect = document.getElementById('marks-subject-select');
    subSelect.innerHTML = '';
    db.subjects.forEach(s => {
        subSelect.innerHTML += `<option value="${s.subject_id}">${s.subject_name}</option>`;
    });
    document.getElementById('marks-grid-container').style.display = 'none';
}

function loadMarksGrid(e) {
    e.preventDefault();
    const subjectId = Number(document.getElementById('marks-subject-select').value);
    
    const subject = db.subjects.find(s => s.subject_id == subjectId);
    if (!subject) return;
    
    const courseStudents = db.students.filter(s => s.course_id == subject.course_id);
    
    const gridBody = document.getElementById('marks-grid-body');
    gridBody.innerHTML = '';
    
    if (courseStudents.length === 0) {
        gridBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No students enrolled in this course.</td></tr>`;
        document.getElementById('save-marks-btn').style.display = 'none';
    } else {
        courseStudents.forEach(st => {
            const markRecord = db.marks.find(m => m.student_id == st.student_id && m.subject_id == subjectId);
            const score = markRecord ? markRecord.obtained_marks : '';
            
            // Check calculated result from results table
            const resultRecord = db.results.find(r => r.student_id == st.student_id && r.subject_id == subjectId);
            const percentStr = resultRecord ? `${resultRecord.percentage}%` : 'N/A';
            const gradeStr = resultRecord ? resultRecord.grade : 'N/A';
            
            gridBody.innerHTML += `
                <tr data-student-id="${st.student_id}">
                    <td><strong>${st.roll_no}</strong></td>
                    <td>${st.full_name}</td>
                    <td>
                        <input type="number" class="marks-input" min="0" max="${subject.max_marks}" value="${score}" placeholder="0-${subject.max_marks}">
                    </td>
                    <td><span class="pct-span">${percentStr}</span></td>
                    <td><span class="badge ${gradeStr === 'F' ? 'badge-red' : 'badge-green'} grade-span">${gradeStr}</span></td>
                </tr>
            `;
        });
        document.getElementById('save-marks-btn').style.display = 'inline-flex';
    }
    
    // Log SELECT
    const sql = `-- Selecting students and retrieving marks & results\nSELECT s.ROLL_NO, s.FULL_NAME, m.OBTAINED_MARKS, r.PERCENTAGE, r.GRADE\nFROM STUDENTS s\nLEFT JOIN MARKS m ON s.STUDENT_ID = m.STUDENT_ID AND m.SUBJECT_ID = ${subjectId}\nLEFT JOIN RESULTS r ON s.STUDENT_ID = r.STUDENT_ID AND r.SUBJECT_ID = ${subjectId}\nWHERE s.COURSE_ID = ${subject.course_id};`;
    showSQLCode(sql);
    
    document.getElementById('marks-grid-container').style.display = 'block';
}

function handleSaveMarks() {
    const subjectId = Number(document.getElementById('marks-subject-select').value);
    const rows = document.querySelectorAll('#marks-grid-body tr');
    const subject = db.subjects.find(s => s.subject_id == subjectId);
    
    let sqlDML = `-- Updating MARKS and triggering PL/SQL engine (AUTO_GRADE_TRIGGER)\n`;
    let count = 0;
    
    rows.forEach(row => {
        const studentId = Number(row.dataset.studentId);
        if (!studentId) return;
        
        const marksVal = row.querySelector('.marks-input').value;
        if (marksVal === '') return;
        
        const score = Number(marksVal);
        if (score < 0 || score > subject.max_marks) {
            showToast(`Marks must be between 0 and ${subject.max_marks}`, "danger");
            return;
        }
        
        // Save to MARKS
        const mIdx = db.marks.findIndex(m => m.student_id == studentId && m.subject_id == subjectId);
        if (mIdx !== -1) {
            db.marks[mIdx].obtained_marks = score;
        } else {
            const mark_id = db.marks.length ? Math.max(...db.marks.map(m => m.mark_id)) + 1 : 1;
            db.marks.push({ mark_id, student_id: studentId, subject_id: subjectId, obtained_marks: score });
        }
        
        // Execute Trigger
        const triggerResult = autoGradeTrigger(studentId, subjectId, score, false);
        
        // Update UI grid row in real time
        row.querySelector('.pct-span').innerText = `${triggerResult.percentage}%`;
        const gradeSpan = row.querySelector('.grade-span');
        gradeSpan.innerText = triggerResult.grade;
        gradeSpan.className = `badge ${triggerResult.grade === 'F' ? 'badge-red' : 'badge-green'} grade-span`;
        
        sqlDML += `MERGE INTO MARKS m USING DUAL ON (m.STUDENT_ID = ${studentId} AND m.SUBJECT_ID = ${subjectId})\n  WHEN MATCHED THEN UPDATE SET m.OBTAINED_MARKS = ${score}\n  WHEN NOT MATCHED THEN INSERT (STUDENT_ID, SUBJECT_ID, OBTAINED_MARKS) VALUES (${studentId}, ${subjectId}, ${score});\n`;
        count++;
    });
    
    saveDB();
    showSQLCode(sqlDML + `COMMIT;`);
    showToast(`Successfully saved test scores for ${count} students. Grades calculated automatically.`, "success");
}

// Render: REPORT CARDS
function prepareReportCardFilters() {
    const studentSelect = document.getElementById('rc-student-select');
    studentSelect.innerHTML = '<option value="">-- Choose Student --</option>';
    db.students.forEach(st => {
        studentSelect.innerHTML += `<option value="${st.student_id}">${st.full_name} (${st.roll_no})</option>`;
    });
    
    document.getElementById('report-card-container').style.display = 'none';
}

function handleViewReportCard(e) {
    e.preventDefault();
    const studentId = Number(document.getElementById('rc-student-select').value);
    const semester = Number(document.getElementById('rc-semester-select').value);
    
    if (!studentId) {
        showToast("Please select a student first.", "warning");
        return;
    }
    
    const student = db.students.find(s => s.student_id == studentId);
    if (!student) return;
    
    // Execute PL/SQL GENERATE_REPORT_CARD Procedure
    const reportCard = generateReportCard(studentId, semester);
    
    // Bind data to Paper UI
    document.getElementById('rc-paper-student-name').innerText = student.full_name;
    document.getElementById('rc-paper-roll-no').innerText = student.roll_no;
    
    const course = db.courses.find(c => c.course_id == student.course_id);
    document.getElementById('rc-paper-course').innerText = course ? course.course_name : 'N/A';
    document.getElementById('rc-paper-semester').innerText = `Semester ${semester}`;
    
    // Load student results from results table for table rows
    const studentResults = db.results.filter(r => r.student_id == studentId);
    const paperBody = document.getElementById('rc-paper-body');
    paperBody.innerHTML = '';
    
    if (studentResults.length === 0) {
        paperBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #64748b;">No subject marks recorded for this semester.</td></tr>`;
    } else {
        studentResults.forEach(r => {
            const subject = db.subjects.find(s => s.subject_id == r.subject_id);
            const mark = db.marks.find(m => m.student_id == studentId && m.subject_id == r.subject_id);
            
            if (subject && mark) {
                paperBody.innerHTML += `
                    <tr>
                        <td>#SUBJ-${subject.subject_id}</td>
                        <td><strong>${subject.subject_name}</strong></td>
                        <td style="text-align: center;">${mark.obtained_marks} / ${subject.max_marks}</td>
                        <td style="text-align: center;">${r.percentage}%</td>
                        <td style="text-align: center; font-weight: 700; color: ${r.grade === 'F' ? '#ef4444' : '#10b981'};">${r.grade}</td>
                    </tr>
                `;
            }
        });
    }
    
    // Bind overall total summary
    document.getElementById('rc-paper-overall-percent').innerText = `${reportCard.total_percent}%`;
    document.getElementById('rc-paper-overall-grade').innerText = reportCard.overall_grade;
    
    // Log Procedure DML
    const sql = `-- Invoking PL/SQL Report Card Compilation Procedure\nEXEC GENERATE_REPORT_CARD(p_student_id => ${studentId}, p_semester => ${semester});\n\n-- Inspecting updated row in REPORT_CARDS table\nSELECT * FROM REPORT_CARDS WHERE STUDENT_ID = ${studentId} AND SEMESTER = ${semester};`;
    showSQLCode(sql);
    
    document.getElementById('report-card-container').style.display = 'block';
}

// Render: DATABASE INSPECTOR
function renderTableData(tableName) {
    const tableHeader = document.getElementById('inspector-table-header');
    const tableBody = document.getElementById('inspector-table-body');
    
    tableHeader.innerHTML = '';
    tableBody.innerHTML = '';
    
    let columns = [];
    let rows = [];
    
    if (tableName === 'DEPARTMENTS') {
        columns = ['DEPARTMENT_ID', 'DEPARTMENT_NAME'];
        rows = db.departments.map(d => [d.department_id, d.department_name]);
    } else if (tableName === 'COURSES') {
        columns = ['COURSE_ID', 'COURSE_NAME', 'DEPARTMENT_ID'];
        rows = db.courses.map(c => [c.course_id, c.course_name, c.department_id]);
    } else if (tableName === 'SUBJECTS') {
        columns = ['SUBJECT_ID', 'SUBJECT_NAME', 'COURSE_ID', 'MAX_MARKS', 'PASSING_MARKS'];
        rows = db.subjects.map(s => [s.subject_id, s.subject_name, s.course_id, s.max_marks, s.passing_marks]);
    } else if (tableName === 'STUDENTS') {
        columns = ['STUDENT_ID', 'ROLL_NO', 'FULL_NAME', 'COURSE_ID', 'SEMESTER'];
        rows = db.students.map(s => [s.student_id, s.roll_no, s.full_name, s.course_id, s.semester]);
    } else if (tableName === 'ATTENDANCE') {
        columns = ['ATTENDANCE_ID', 'STUDENT_ID', 'SUBJECT_ID', 'ATTENDANCE_DATE', 'STATUS'];
        rows = db.attendance.map(a => [a.attendance_id, a.student_id, a.subject_id, a.attendance_date, a.status]);
    } else if (tableName === 'MARKS') {
        columns = ['MARK_ID', 'STUDENT_ID', 'SUBJECT_ID', 'OBTAINED_MARKS'];
        rows = db.marks.map(m => [m.mark_id, m.student_id, m.subject_id, m.obtained_marks]);
    } else if (tableName === 'RESULTS') {
        columns = ['RESULT_ID', 'STUDENT_ID', 'SUBJECT_ID', 'PERCENTAGE', 'GRADE'];
        rows = db.results.map(r => [r.result_id, r.student_id, r.subject_id, `${r.percentage}%`, r.grade]);
    } else if (tableName === 'REPORT_CARDS') {
        columns = ['REPORT_CARD_ID', 'STUDENT_ID', 'SEMESTER', 'OVERALL_GRADE', 'TOTAL_PERCENT', 'GENERATED_DATE'];
        rows = db.report_cards.map(rc => [rc.report_card_id, rc.student_id, rc.semester, rc.overall_grade, `${rc.total_percent}%`, rc.generated_date]);
    }
    
    // Header
    columns.forEach(col => {
        tableHeader.innerHTML += `<th>${col}</th>`;
    });
    
    // Body rows
    if (rows.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="${columns.length}" style="text-align: center; color: var(--text-muted);">Table is empty (No records found).</td></tr>`;
    } else {
        rows.forEach(row => {
            tableBody.innerHTML += `
                <tr>
                    ${row.map(val => `<td>${val}</td>`).join('')}
                </tr>
            `;
        });
    }
    
    // Render code schema
    showSQLForTableSchema(tableName);
}

// --- 5. SYNTAX HIGHLIGHTING & CODE CONSOLE DISPLAY ---

function showSQLCode(sql) {
    const codeBlock = document.getElementById('inspector-code-block');
    codeBlock.innerHTML = highlightSQL(sql);
}

function highlightSQL(sql) {
    const keywords = ['CREATE', 'TABLE', 'OR', 'REPLACE', 'PROCEDURE', 'FUNCTION', 'TRIGGER', 'BEFORE', 'AFTER', 'INSERT', 'UPDATE', 'DELETE', 'ON', 'FOR', 'EACH', 'ROW', 'DECLARE', 'BEGIN', 'END', 'IF', 'THEN', 'ELSIF', 'ELSE', 'RETURN', 'SELECT', 'INTO', 'FROM', 'WHERE', 'AND', 'JOIN', 'MERGE', 'USING', 'DUAL', 'WHEN', 'MATCHED', 'SET', 'VALUES', 'CURSOR', 'IS', 'LOOP', 'COMMIT', 'CONSTRAINT', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'CHECK', 'UNIQUE', 'NOT', 'NULL', 'GENERATED', 'BY', 'DEFAULT', 'AS', 'IDENTITY', 'NUMBER', 'VARCHAR2', 'DATE', 'DEFAULT', 'SYSDATE', 'TO_DATE', 'TRUNCATE', 'ALTER', 'MODIFY'];
    
    let highlighted = sql;
    // Replace comments
    highlighted = highlighted.replace(/(--.*)/g, '<span class="comment">$1</span>');
    // Replace strings
    highlighted = highlighted.replace(/('([^'\\]|\\.)*')/g, '<span class="string">$1</span>');
    
    // Replace keywords (with word boundaries)
    keywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        highlighted = highlighted.replace(regex, match => `<span class="keyword">${match.toUpperCase()}</span>`);
    });
    
    // Replace numbers
    highlighted = highlighted.replace(/\b(\d+)\b/g, '<span class="number">$1</span>');
    
    return highlighted;
}

function showSQLForView(viewName) {
    let sql = '';
    
    if (viewName === 'dashboard') {
        sql = `-- SQL Queries driving the Dashboard Statistics\n\n` +
              `-- 1. Get Total Students count\n` +
              `SELECT COUNT(*) FROM STUDENTS;\n\n` +
              `-- 2. Get Total Courses count\n` +
              `SELECT COUNT(*) FROM COURSES;\n\n` +
              `-- 3. Calculate overall student grade percentage average\n` +
              `SELECT ROUND(AVG(PERCENTAGE), 1) FROM RESULTS;\n\n` +
              `-- 4. Calculate attendance percentage rate\n` +
              `SELECT ROUND((COUNT(CASE WHEN STATUS = 'Present' THEN 1 END) / COUNT(*)) * 100) AS ATTENDANCE_RATE\n` +
              `FROM ATTENDANCE;\n\n` +
              `-- 5. Select recently registered students\n` +
              `SELECT s.ROLL_NO, s.FULL_NAME, c.COURSE_NAME\n` +
              `FROM STUDENTS s\n` +
              `JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID\n` +
              `ORDER BY s.STUDENT_ID DESC;`;
    } else if (viewName === 'students') {
        sql = `-- Querying all students for registration list\n` +
              `SELECT s.STUDENT_ID, s.ROLL_NO, s.FULL_NAME, c.COURSE_NAME, s.SEMESTER\n` +
              `FROM STUDENTS s\n` +
              `JOIN COURSES c ON s.COURSE_ID = c.COURSE_ID\n` +
              `ORDER BY s.ROLL_NO ASC;\n\n` +
              `-- Querying courses list for input selector dropdown\n` +
              `SELECT COURSE_ID, COURSE_NAME FROM COURSES;`;
    } else if (viewName === 'subjects') {
        sql = `-- Fetching courses and listing their respective subjects\n` +
              `SELECT c.COURSE_NAME, s.SUBJECT_ID, s.SUBJECT_NAME, s.MAX_MARKS, s.PASSING_MARKS\n` +
              `FROM COURSES c\n` +
              `LEFT JOIN SUBJECTS s ON c.COURSE_ID = s.COURSE_ID\n` +
              `ORDER BY c.COURSE_NAME, s.SUBJECT_NAME;`;
    } else if (viewName === 'attendance') {
        sql = `-- 1. Select subjects for filtering dropdown list\n` +
              `SELECT SUBJECT_ID, SUBJECT_NAME FROM SUBJECTS;\n\n` +
              `-- 2. Populate Interactive Grid\n` +
              `SELECT s.ROLL_NO, s.FULL_NAME, a.STATUS\n` +
              `FROM STUDENTS s\n` +
              `LEFT JOIN ATTENDANCE a ON s.STUDENT_ID = a.STUDENT_ID\n` +
              `  AND a.SUBJECT_ID = :p_subject_id AND a.ATTENDANCE_DATE = :p_date\n` +
              `WHERE s.COURSE_ID = (SELECT COURSE_ID FROM SUBJECTS WHERE SUBJECT_ID = :p_subject_id);`;
    } else if (viewName === 'marks') {
        sql = `-- 1. Select subjects for faculty selector\n` +
              `SELECT SUBJECT_ID, SUBJECT_NAME FROM SUBJECTS;\n\n` +
              `-- 2. Fetch marks registry grid. Auto calculations pull from RESULTS table\n` +
              `SELECT s.ROLL_NO, s.FULL_NAME, m.OBTAINED_MARKS, r.PERCENTAGE, r.GRADE\n` +
              `FROM STUDENTS s\n` +
              `LEFT JOIN MARKS m ON s.STUDENT_ID = m.STUDENT_ID AND m.SUBJECT_ID = :p_subject_id\n` +
              `LEFT JOIN RESULTS r ON s.STUDENT_ID = r.STUDENT_ID AND r.SUBJECT_ID = :p_subject_id\n` +
              `WHERE s.COURSE_ID = (SELECT COURSE_ID FROM SUBJECTS WHERE SUBJECT_ID = :p_subject_id);`;
    } else if (viewName === 'reportcard') {
        sql = `-- 1. Get student listing for dropdown selector\n` +
              `SELECT STUDENT_ID, FULL_NAME, ROLL_NO FROM STUDENTS;\n\n` +
              `-- 2. PL/SQL procedure description compiling report card\n` +
              `DESCRIBE GENERATE_REPORT_CARD;`;
    } else {
        sql = `-- Ready to execute SQL or PL/SQL program units.`;
    }
    
    showSQLCode(sql);
}

function showSQLForTableSchema(tableName) {
    let sql = '';
    
    if (tableName === 'DEPARTMENTS') {
        sql = `-- DDL Schema for DEPARTMENTS Table\n` +
              `CREATE TABLE DEPARTMENTS (\n` +
              `    DEPARTMENT_ID   NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    DEPARTMENT_NAME VARCHAR2(100) NOT NULL,\n` +
              `    CONSTRAINT PK_DEPARTMENTS PRIMARY KEY (DEPARTMENT_ID),\n` +
              `    CONSTRAINT UQ_DEPARTMENT_NAME UNIQUE (DEPARTMENT_NAME)\n` +
              `);`;
    } else if (tableName === 'COURSES') {
        sql = `-- DDL Schema for COURSES Table\n` +
              `CREATE TABLE COURSES (\n` +
              `    COURSE_ID       NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    COURSE_NAME     VARCHAR2(100) NOT NULL,\n` +
              `    DEPARTMENT_ID   NUMBER NOT NULL,\n` +
              `    CONSTRAINT PK_COURSES PRIMARY KEY (COURSE_ID),\n` +
              `    CONSTRAINT FK_COURSES_DEPARTMENTS FOREIGN KEY (DEPARTMENT_ID)\n` +
              `        REFERENCES DEPARTMENTS(DEPARTMENT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT UQ_COURSE_NAME UNIQUE (COURSE_NAME)\n` +
              `);`;
    } else if (tableName === 'SUBJECTS') {
        sql = `-- DDL Schema for SUBJECTS Table\n` +
              `CREATE TABLE SUBJECTS (\n` +
              `    SUBJECT_ID      NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    SUBJECT_NAME    VARCHAR2(100) NOT NULL,\n` +
              `    COURSE_ID       NUMBER NOT NULL,\n` +
              `    MAX_MARKS       NUMBER DEFAULT 100,\n` +
              `    PASSING_MARKS   NUMBER DEFAULT 40,\n` +
              `    CONSTRAINT PK_SUBJECTS PRIMARY KEY (SUBJECT_ID),\n` +
              `    CONSTRAINT FK_SUBJECTS_COURSES FOREIGN KEY (COURSE_ID)\n` +
              `        REFERENCES COURSES(COURSE_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT CHK_MAX_MARKS CHECK (MAX_MARKS > 0),\n` +
              `    CONSTRAINT CHK_PASSING_MARKS CHECK (PASSING_MARKS >= 0 AND PASSING_MARKS <= MAX_MARKS),\n` +
              `    CONSTRAINT UQ_SUBJECT_COURSE UNIQUE (SUBJECT_NAME, COURSE_ID)\n` +
              `);`;
    } else if (tableName === 'STUDENTS') {
        sql = `-- DDL Schema for STUDENTS Table\n` +
              `CREATE TABLE STUDENTS (\n` +
              `    STUDENT_ID      NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    ROLL_NO         VARCHAR2(20) NOT NULL,\n` +
              `    FULL_NAME       VARCHAR2(150) NOT NULL,\n` +
              `    COURSE_ID       NUMBER NOT NULL,\n` +
              `    SEMESTER        NUMBER NOT NULL,\n` +
              `    CONSTRAINT PK_STUDENTS PRIMARY KEY (STUDENT_ID),\n` +
              `    CONSTRAINT UQ_STUDENT_ROLL UNIQUE (ROLL_NO),\n` +
              `    CONSTRAINT FK_STUDENTS_COURSES FOREIGN KEY (COURSE_ID)\n` +
              `        REFERENCES COURSES(COURSE_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT CHK_STUDENT_SEMESTER CHECK (SEMESTER BETWEEN 1 AND 8)\n` +
              `);`;
    } else if (tableName === 'ATTENDANCE') {
        sql = `-- DDL Schema for ATTENDANCE Table\n` +
              `CREATE TABLE ATTENDANCE (\n` +
              `    ATTENDANCE_ID   NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    STUDENT_ID      NUMBER NOT NULL,\n` +
              `    SUBJECT_ID      NUMBER NOT NULL,\n` +
              `    ATTENDANCE_DATE DATE DEFAULT SYSDATE NOT NULL,\n` +
              `    STATUS          VARCHAR2(10) NOT NULL,\n` +
              `    CONSTRAINT PK_ATTENDANCE PRIMARY KEY (ATTENDANCE_ID),\n` +
              `    CONSTRAINT FK_ATTENDANCE_STUDENTS FOREIGN KEY (STUDENT_ID)\n` +
              `        REFERENCES STUDENTS(STUDENT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT FK_ATTENDANCE_SUBJECTS FOREIGN KEY (SUBJECT_ID)\n` +
              `        REFERENCES SUBJECTS(SUBJECT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT CHK_ATTENDANCE_STATUS CHECK (STATUS IN ('Present', 'Absent')),\n` +
              `    CONSTRAINT UQ_STUDENT_SUBJ_DATE UNIQUE (STUDENT_ID, SUBJECT_ID, ATTENDANCE_DATE)\n` +
              `);`;
    } else if (tableName === 'MARKS') {
        sql = `-- DDL Schema for MARKS Table\n` +
              `CREATE TABLE MARKS (\n` +
              `    MARK_ID         NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    STUDENT_ID      NUMBER NOT NULL,\n` +
              `    SUBJECT_ID      NUMBER NOT NULL,\n` +
              `    OBTAINED_MARKS  NUMBER NOT NULL,\n` +
              `    CONSTRAINT PK_MARKS PRIMARY KEY (MARK_ID),\n` +
              `    CONSTRAINT FK_MARKS_STUDENTS FOREIGN KEY (STUDENT_ID)\n` +
              `        REFERENCES STUDENTS(STUDENT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT FK_MARKS_SUBJECTS FOREIGN KEY (SUBJECT_ID)\n` +
              `        REFERENCES SUBJECTS(SUBJECT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT UQ_STUDENT_SUBJECT_MARKS UNIQUE (STUDENT_ID, SUBJECT_ID)\n` +
              `);`;
    } else if (tableName === 'RESULTS') {
        sql = `-- DDL Schema for RESULTS Table (Populated via PL/SQL Trigger AUTO_GRADE_TRIGGER)\n` +
              `CREATE TABLE RESULTS (\n` +
              `    RESULT_ID       NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    STUDENT_ID      NUMBER NOT NULL,\n` +
              `    SUBJECT_ID      NUMBER NOT NULL,\n` +
              `    PERCENTAGE      NUMBER(5,2) NOT NULL,\n` +
              `    GRADE           VARCHAR2(2) NOT NULL,\n` +
              `    CONSTRAINT PK_RESULTS PRIMARY KEY (RESULT_ID),\n` +
              `    CONSTRAINT FK_RESULTS_STUDENTS FOREIGN KEY (STUDENT_ID)\n` +
              `        REFERENCES STUDENTS(STUDENT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT FK_RESULTS_SUBJECTS FOREIGN KEY (SUBJECT_ID)\n` +
              `        REFERENCES SUBJECTS(SUBJECT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT UQ_STUDENT_SUBJECT_RESULTS UNIQUE (STUDENT_ID, SUBJECT_ID),\n` +
              `    CONSTRAINT CHK_RESULT_PERCENT CHECK (PERCENTAGE BETWEEN 0 AND 100)\n` +
              `);`;
    } else if (tableName === 'REPORT_CARDS') {
        sql = `-- DDL Schema for REPORT_CARDS Table (Generated via GENERATE_REPORT_CARD)\n` +
              `CREATE TABLE REPORT_CARDS (\n` +
              `    REPORT_CARD_ID  NUMBER GENERATED BY DEFAULT AS IDENTITY,\n` +
              `    STUDENT_ID      NUMBER NOT NULL,\n` +
              `    SEMESTER        NUMBER NOT NULL,\n` +
              `    OVERALL_GRADE   VARCHAR2(2) NOT NULL,\n` +
              `    TOTAL_PERCENT   NUMBER(5,2) NOT NULL,\n` +
              `    GENERATED_DATE  DATE DEFAULT SYSDATE NOT NULL,\n` +
              `    CONSTRAINT PK_REPORT_CARDS PRIMARY KEY (REPORT_CARD_ID),\n` +
              `    CONSTRAINT FK_REPORT_CARDS_STUDENTS FOREIGN KEY (STUDENT_ID)\n` +
              `        REFERENCES STUDENTS(STUDENT_ID) ON DELETE CASCADE,\n` +
              `    CONSTRAINT UQ_STUDENT_SEMESTER_RC UNIQUE (STUDENT_ID, SEMESTER)\n` +
              `);`;
    }
    
    showSQLCode(sql);
}

// --- 6. TOAST NOTIFICATION UTILITY ---
function showToast(message, type = 'primary') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'danger') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    toast.innerHTML = `
        <i class="fas ${icon} toast-icon"></i>
        <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Trigger transition reflow
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Remove after 3.5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Expose deleteStudent globally to link onclick attributes in HTML
window.deleteStudent = deleteStudent;
window.resetDatabase = () => {
    if (confirm("Reset local mock database to original sample data?")) {
        initDB(true);
        renderDashboard();
        showToast("Database successfully reset to sample data.", "success");
    }
};
