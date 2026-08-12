// ==========================================
// Academic Portal SPA JavaScript Engine
// Controls routing, JWT, API requests & exports
// ==========================================

const API_BASE = window.location.origin;

// State management
let state = {
    token: localStorage.getItem('sms_token') || null,
    user: JSON.parse(localStorage.getItem('sms_user')) || null,
    courses: [],
    departments: [],
    adminStudents: [],
    studentsPage: 1,
    studentsPageSize: 8,
    currentAdminReport: { type: 'attendance', rows: [] }
};

// Toast notification helper
const toastEl = document.getElementById('live-toast');
const toastText = document.getElementById('toast-body-text');
const bootstrapToast = new bootstrap.Toast(toastEl, { delay: 4000 });

function showToast(message, type = 'success') {
    toastText.innerText = message;
    toastEl.className = `toast align-items-center text-white border-0 bg-${type === 'success' ? 'success' : type === 'danger' ? 'danger' : 'warning'}`;
    bootstrapToast.show();
}

// Fetch helper with JWT auth header injected automatically
async function apiFetch(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...(state.token ? { 'Authorization': `Bearer ${state.token}` } : {}),
        ...options.headers
    };
    
    const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'Server request failed.');
    }
    return data;
}

// App shell initialization
document.addEventListener('DOMContentLoaded', () => {
    checkSession();
    
    // Auth Login Submit
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Global Logout Button
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // View navigation buttons mapping
    document.querySelectorAll('.menu-link-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetView = e.currentTarget.dataset.view;
            switchView(targetView);
        });
    });

    // Student Search filter
    document.getElementById('student-search-input').addEventListener('input', filterStudentsTable);
    document.getElementById('btn-students-prev').addEventListener('click', () => changeStudentsPage(-1));
    document.getElementById('btn-students-next').addEventListener('click', () => changeStudentsPage(1));

    // CSV Exporter
    document.getElementById('btn-export-students-csv').addEventListener('click', exportStudentsToCSV);
    document.getElementById('btn-load-attendance-report').addEventListener('click', loadAdminAttendanceReport);
    document.getElementById('btn-load-result-report').addEventListener('click', loadAdminResultReport);
    document.getElementById('btn-export-admin-report').addEventListener('click', exportAdminReportCSV);
    document.getElementById('admin-report-filter-form').addEventListener('submit', (e) => {
        e.preventDefault();
        loadAdminAttendanceReport();
    });
    
    // Form Submissions
    document.getElementById('student-form').addEventListener('submit', saveStudentForm);
    document.getElementById('teacher-form').addEventListener('submit', saveTeacherForm);
    document.getElementById('attendance-filter-form').addEventListener('submit', loadAttendanceGrid);
    document.getElementById('btn-save-attendance').addEventListener('click', saveAttendanceGrid);
    document.getElementById('marks-filter-form').addEventListener('submit', loadMarksGrid);
    document.getElementById('btn-save-marks').addEventListener('click', saveMarksGrid);
    document.getElementById('reportcard-filter-form').addEventListener('submit', compileReportCard);
    document.getElementById('student-rc-filter-form').addEventListener('submit', loadStudentReportCard);
    
    // Print / PDF helpers
    document.getElementById('btn-print-report').addEventListener('click', () => printReportPaper('report-card-paper-modal'));
    document.getElementById('btn-student-print-report').addEventListener('click', () => printReportPaper('student-report-card-paper'));
    document.getElementById('btn-download-pdf').addEventListener('click', () => downloadReportCardPDF('report-card-paper-modal', 'Report_Card'));
    document.getElementById('btn-student-download-pdf').addEventListener('click', () => downloadReportCardPDF('student-report-card-paper', 'Student_Transcript'));
});

// Check if user is already logged in
function checkSession() {
    if (state.token && state.user) {
        setupAppWorkspace();
    } else {
        showLoginOverlay();
    }
}

// Handle login submission
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const role = document.getElementById('login-role').value;
    
    try {
        const data = await apiFetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password, role })
        });
        
        state.token = data.token;
        state.user = data.user;
        localStorage.setItem('sms_token', data.token);
        localStorage.setItem('sms_user', JSON.stringify(data.user));
        
        showToast(`Welcome back, ${data.user.name}!`, 'success');
        document.getElementById('login-form').reset();
        setupAppWorkspace();
    } catch (err) {
        showToast(err.message, 'danger');
    }
}

// Handle User Logout
function handleLogout() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('sms_token');
    localStorage.removeItem('sms_user');
    showToast("Logged out successfully.", "success");
    showLoginOverlay();
}

function showLoginOverlay() {
    document.getElementById('workspace-container').classList.add('d-none');
    document.getElementById('login-container').classList.remove('d-none');
}

function setupAppWorkspace() {
    document.getElementById('login-container').classList.add('d-none');
    document.getElementById('workspace-container').classList.remove('d-none');
    
    // Bind Profile Display Details
    document.getElementById('user-display-name').innerText = state.user.name;
    document.getElementById('user-display-role').innerText = state.user.role;
    
    // Display database connection status (queried from backend mode)
    fetchDBMode();

    // Toggle Role-based side navigation panels
    document.querySelectorAll('.role-menu').forEach(m => m.classList.add('d-none'));
    document.getElementById(`menu-${state.user.role}`).classList.remove('d-none');
    
    // Reset active view mapping and navigate to default role landing
    const defaultViews = {
        admin: 'admin-dashboard-view',
        teacher: 'teacher-dashboard-view',
        student: 'student-dashboard-view'
    };
    switchView(defaultViews[state.user.role]);
}

async function fetchDBMode() {
    try {
        const statusBadge = document.getElementById('db-connection-status');
        const status = await apiFetch('/api/auth/status');
        if (status.databaseMode === 'oracle') {
            statusBadge.innerHTML = `<i class="fas fa-database"></i> Oracle Database`;
            statusBadge.className = "navbar-status status-oracle";
        } else {
            statusBadge.innerHTML = `<i class="fas fa-database"></i> Mock Database`;
            statusBadge.className = "navbar-status status-mock";
        }
    } catch (err) {
        const statusBadge = document.getElementById('db-connection-status');
        statusBadge.innerHTML = `<i class="fas fa-wifi-slash"></i> Database Status Unknown`;
        statusBadge.className = "navbar-status status-mock";
    }
}

// Switch active SPA screens
function switchView(viewId) {
    document.querySelectorAll('.content-view').forEach(view => view.classList.add('d-none'));
    document.getElementById(viewId).classList.remove('d-none');
    
    // Map links states
    document.querySelectorAll('.menu-link-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === viewId) btn.classList.add('active');
    });
    
    // Update navbar headers
    const titleMapping = {
        'admin-dashboard-view': 'Admin Overview Dashboard',
        'admin-students-view': 'Manage Registered Students',
        'admin-teachers-view': 'Manage Faculty Accounts',
        'admin-audits-view': 'Student Audit Trails (PL/SQL Logs)',
        'admin-reports-view': 'Academic Attendance and Result Reports',
        'teacher-dashboard-view': 'Faculty Overview Dashboard',
        'teacher-attendance-view': 'Digital Attendance Register',
        'teacher-marks-view': 'Faculty Gradebook Registry',
        'teacher-reportcards-view': 'Semester Report Compiler',
        'student-dashboard-view': 'Student Performance Dashboard',
        'student-reportcards-view': 'View Official Semester Transcript'
    };
    document.getElementById('current-view-title').innerText = titleMapping[viewId] || 'Portal Home';
    
    // Initialize module data loadings
    if (viewId === 'admin-dashboard-view') loadAdminDashboard();
    else if (viewId === 'admin-students-view') loadAdminStudents();
    else if (viewId === 'admin-teachers-view') loadAdminTeachers();
    else if (viewId === 'admin-audits-view') loadAdminAudits();
    else if (viewId === 'admin-reports-view') loadAdminReports();
    else if (viewId === 'teacher-dashboard-view') loadTeacherDashboard();
    else if (viewId === 'teacher-attendance-view') initTeacherAttendanceFilters();
    else if (viewId === 'teacher-marks-view') initTeacherMarksFilters();
    else if (viewId === 'teacher-reportcards-view') initTeacherReportcardFilters();
    else if (viewId === 'student-dashboard-view') loadStudentDashboard();
    else if (viewId === 'student-reportcards-view') initStudentReportcardFilters();
}

// ==================== VIEW MODULE INITIALIZERS ====================

// --- ADMIN PORTAL ---
async function loadAdminDashboard() {
    try {
        const stats = await apiFetch('/api/admin/dashboard');
        document.getElementById('admin-stat-students').innerText = stats.studentsCount;
        document.getElementById('admin-stat-teachers').innerText = stats.teachersCount;
        document.getElementById('admin-stat-average').innerText = `${stats.classAverage}%`;
        document.getElementById('admin-stat-attendance').innerText = `${stats.attendanceRate}%`;
        
        const actList = document.getElementById('admin-recent-activities');
        actList.innerHTML = '';
        if (stats.activities.length === 0) {
            actList.innerHTML = `<li class="list-group-item text-muted text-center py-3">No system logs recorded yet.</li>`;
        } else {
            stats.activities.forEach(act => {
                const dateStr = new Date(act.time).toLocaleString();
                actList.innerHTML += `
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <i class="fas fa-history text-secondary me-2"></i> ${act.log}
                        </div>
                        <span class="badge bg-light text-muted border">${dateStr}</span>
                    </li>
                `;
            });
        }
    } catch (err) {
        showToast("Error loading admin stats dashboard.", 'danger');
    }
}

async function loadAdminStudents() {
    try {
        // Load course list for student creation dropdown first
        if (state.courses.length === 0) {
            const listData = await apiFetch('/api/admin/select-lists');
            state.courses = listData.courses;
            state.departments = listData.departments;
            
            // Populate select lists
            const courseSelect = document.getElementById('student-form-course');
            courseSelect.innerHTML = '';
            state.courses.forEach(c => {
                courseSelect.innerHTML += `<option value="${c.COURSE_ID}">${c.COURSE_NAME}</option>`;
            });
        }
        
        state.adminStudents = await apiFetch('/api/admin/students');
        state.studentsPage = 1;
        renderAdminStudentsTable();
    } catch (err) {
        showToast("Failed to load students directory list.", 'danger');
    }
}

// Filter students locally via search bar
function filterStudentsTable() {
    state.studentsPage = 1;
    renderAdminStudentsTable();
}

function getFilteredAdminStudents() {
    const query = document.getElementById('student-search-input').value.toLowerCase().trim();
    if (!query) return state.adminStudents;
    return state.adminStudents.filter(s =>
        `${s.ROLL_NO} ${s.FULL_NAME} ${s.COURSE_NAME} ${s.EMAIL} ${s.PHONE}`.toLowerCase().includes(query)
    );
}

function renderAdminStudentsTable() {
    const students = getFilteredAdminStudents();
    const totalPages = Math.max(1, Math.ceil(students.length / state.studentsPageSize));
    state.studentsPage = Math.min(Math.max(state.studentsPage, 1), totalPages);

    const start = (state.studentsPage - 1) * state.studentsPageSize;
    const pageRows = students.slice(start, start + state.studentsPageSize);
    const tbody = document.getElementById('admin-students-table-body');
    tbody.innerHTML = '';

    if (pageRows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-3">No matching student records found.</td></tr>`;
    } else {
        pageRows.forEach(s => {
            tbody.innerHTML += `
                <tr data-student-id="${s.STUDENT_ID}">
                    <td><strong>${s.ROLL_NO}</strong></td>
                    <td>${s.FULL_NAME}</td>
                    <td>${s.COURSE_NAME}</td>
                    <td>Semester ${s.SEMESTER}</td>
                    <td>${s.EMAIL}</td>
                    <td>${s.PHONE}</td>
                    <td>${s.DOB}</td>
                    <td class="text-end">
                        <button class="btn btn-outline-primary btn-sm me-1" onclick="editStudent(${s.STUDENT_ID})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-sm" onclick="deleteStudent(${s.STUDENT_ID})">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    }

    const end = students.length === 0 ? 0 : Math.min(start + pageRows.length, students.length);
    document.getElementById('students-pagination-summary').innerText = students.length === 0
        ? 'Showing 0 students'
        : `Showing ${start + 1}-${end} of ${students.length} students`;
    document.getElementById('btn-students-prev').disabled = state.studentsPage <= 1;
    document.getElementById('btn-students-next').disabled = state.studentsPage >= totalPages;
}

function changeStudentsPage(delta) {
    state.studentsPage += delta;
    renderAdminStudentsTable();
}

// Student form save (Create or Edit)
async function saveStudentForm(e) {
    e.preventDefault();
    const studentId = document.getElementById('student-form-id').value;
    const isEdit = !!studentId;
    
    const body = {
        roll_no: document.getElementById('student-form-roll').value.trim(),
        full_name: document.getElementById('student-form-name').value.trim(),
        course_id: Number(document.getElementById('student-form-course').value),
        semester: Number(document.getElementById('student-form-semester').value),
        email: document.getElementById('student-form-email').value.trim(),
        phone: document.getElementById('student-form-phone').value.trim(),
        address: document.getElementById('student-form-address').value.trim(),
        dob: document.getElementById('student-form-dob').value
    };
    
    if (!isEdit) {
        body.password = document.getElementById('student-form-password').value || 'password123';
    }
    
    try {
        const endpoint = isEdit ? `/api/admin/students/${studentId}` : '/api/admin/students';
        const method = isEdit ? 'PUT' : 'POST';
        
        await apiFetch(endpoint, {
            method,
            body: JSON.stringify(body)
        });
        
        showToast(isEdit ? "Student details updated." : "Student registered successfully.", "success");
        bootstrap.Modal.getInstance(document.getElementById('studentModal')).hide();
        document.getElementById('student-form').reset();
        loadAdminStudents();
    } catch (err) {
        showToast(err.message, "danger");
    }
}

// Trigger edit student modal
window.editStudent = async function(studentId) {
    try {
        const students = await apiFetch('/api/admin/students');
        const s = students.find(stud => stud.STUDENT_ID == studentId);
        if (!s) return;
        
        document.getElementById('student-form-id').value = s.STUDENT_ID;
        document.getElementById('student-form-roll').value = s.ROLL_NO;
        document.getElementById('student-form-name').value = s.FULL_NAME;
        document.getElementById('student-form-course').value = s.COURSE_ID;
        document.getElementById('student-form-semester').value = s.SEMESTER;
        document.getElementById('student-form-email').value = s.EMAIL;
        document.getElementById('student-form-phone').value = s.PHONE;
        document.getElementById('student-form-address').value = s.ADDRESS;
        document.getElementById('student-form-dob').value = s.DOB;
        
        // Hide password field during editing
        document.getElementById('student-password-container').classList.add('d-none');
        document.getElementById('studentModalLabel').innerText = "Edit Student Profile";
        
        new bootstrap.Modal(document.getElementById('studentModal')).show();
    } catch (err) {
        showToast("Error reading student details.", "danger");
    }
};

// Reset student modal fields on trigger
document.getElementById('studentModal').addEventListener('hidden.bs.modal', () => {
    document.getElementById('student-form-id').value = '';
    document.getElementById('student-form').reset();
    document.getElementById('student-password-container').classList.remove('d-none');
    document.getElementById('studentModalLabel').innerText = "Register Student";
});

window.deleteStudent = async function(studentId) {
    if (!confirm("Are you sure you want to delete this student record? This operation executes cascading deletes on grades and reports, and logs an action in the database audit log.")) return;
    try {
        await apiFetch(`/api/admin/students/${studentId}`, { method: 'DELETE' });
        showToast("Student deleted and changes logged to database audit logs.", "success");
        loadAdminStudents();
    } catch (err) {
        showToast(err.message, "danger");
    }
};

// CSV table exporter for students
function exportStudentsToCSV() {
    const rows = getFilteredAdminStudents();
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Roll Number,Full Name,Course,Semester,Email,Phone,DOB\n";
    
    rows.forEach(s => {
        const rowData = [
            s.ROLL_NO,
            s.FULL_NAME,
            s.COURSE_NAME,
            `Semester ${s.SEMESTER}`,
            s.EMAIL,
            s.PHONE,
            s.DOB
        ].map(txt => `"${String(txt).replace(/"/g, '""')}"`).join(',');
        csvContent += rowData + "\n";
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `GEC_Student_Roster_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Admin: Faculty Management
async function loadAdminTeachers() {
    try {
        if (state.departments.length === 0) {
            const listData = await apiFetch('/api/admin/select-lists');
            state.courses = listData.courses;
            state.departments = listData.departments;
        }
        
        // Populate select list in form
        const deptSelect = document.getElementById('teacher-form-dept');
        deptSelect.innerHTML = '';
        state.departments.forEach(d => {
            deptSelect.innerHTML += `<option value="${d.DEPARTMENT_ID}">${d.DEPARTMENT_NAME}</option>`;
        });
        
        const teachers = await apiFetch('/api/admin/teachers');
        const tbody = document.getElementById('admin-teachers-table-body');
        tbody.innerHTML = '';
        
        teachers.forEach(t => {
            tbody.innerHTML += `
                <tr>
                    <td><strong>${t.FULL_NAME}</strong></td>
                    <td>${t.EMAIL}</td>
                    <td>${t.PHONE}</td>
                    <td>${t.DEPARTMENT_NAME}</td>
                    <td class="text-end">
                        <button class="btn btn-outline-primary btn-sm me-1" onclick="editTeacher(${t.TEACHER_ID})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-sm" onclick="deleteTeacher(${t.TEACHER_ID})">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        showToast("Failed to load teachers directory list.", "danger");
    }
}

async function saveTeacherForm(e) {
    e.preventDefault();
    const teacherId = document.getElementById('teacher-form-id').value;
    const isEdit = !!teacherId;
    
    const body = {
        full_name: document.getElementById('teacher-form-name').value.trim(),
        email: document.getElementById('teacher-form-email').value.trim(),
        phone: document.getElementById('teacher-form-phone').value.trim(),
        department_id: Number(document.getElementById('teacher-form-dept').value)
    };
    
    if (!isEdit) {
        body.password = document.getElementById('teacher-form-password').value || 'password123';
    }
    
    try {
        const endpoint = isEdit ? `/api/admin/teachers/${teacherId}` : '/api/admin/teachers';
        const method = isEdit ? 'PUT' : 'POST';
        
        await apiFetch(endpoint, { method, body: JSON.stringify(body) });
        showToast(isEdit ? "Teacher details updated." : "Teacher account created.", "success");
        bootstrap.Modal.getInstance(document.getElementById('teacherModal')).hide();
        document.getElementById('teacher-form').reset();
        loadAdminTeachers();
    } catch (err) {
        showToast(err.message, "danger");
    }
}

window.editTeacher = async function(teacherId) {
    try {
        const teachers = await apiFetch('/api/admin/teachers');
        const t = teachers.find(teach => teach.TEACHER_ID == teacherId);
        if (!t) return;
        
        document.getElementById('teacher-form-id').value = t.TEACHER_ID;
        document.getElementById('teacher-form-name').value = t.FULL_NAME;
        document.getElementById('teacher-form-email').value = t.EMAIL;
        document.getElementById('teacher-form-phone').value = t.PHONE;
        document.getElementById('teacher-form-dept').value = t.DEPARTMENT_ID;
        
        document.getElementById('teacher-password-container').classList.add('d-none');
        document.getElementById('teacherModalLabel').innerText = "Edit Teacher Details";
        
        new bootstrap.Modal(document.getElementById('teacherModal')).show();
    } catch (err) {
        showToast("Error reading teacher details.", "danger");
    }
};

document.getElementById('teacherModal').addEventListener('hidden.bs.modal', () => {
    document.getElementById('teacher-form-id').value = '';
    document.getElementById('teacher-form').reset();
    document.getElementById('teacher-password-container').classList.remove('d-none');
    document.getElementById('teacherModalLabel').innerText = "Add Faculty Teacher";
});

window.deleteTeacher = async function(teacherId) {
    if (!confirm("Are you sure you want to delete this teacher account?")) return;
    try {
        await apiFetch(`/api/admin/teachers/${teacherId}`, { method: 'DELETE' });
        showToast("Teacher account deleted successfully.", "success");
        loadAdminTeachers();
    } catch (err) {
        showToast(err.message, "danger");
    }
};

async function loadAdminAudits() {
    try {
        const logs = await apiFetch('/api/admin/audits');
        const tbody = document.getElementById('admin-audits-table-body');
        tbody.innerHTML = '';
        
        if (logs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">No student modifications logged in system.</td></tr>`;
        } else {
            logs.forEach(log => {
                const badgeClass = log.ACTION === 'UPDATE' ? 'bg-info' : 'bg-danger';
                tbody.innerHTML += `
                    <tr>
                        <td>#AUD-${log.AUDIT_ID}</td>
                        <td>${log.STUDENT_ID}</td>
                        <td><span class="badge ${badgeClass}">${log.ACTION}</span></td>
                        <td>${log.OLD_NAME || '-'}</td>
                        <td>${log.NEW_NAME || '-'}</td>
                        <td>${log.CHANGED_BY}</td>
                        <td>${log.CHANGED_DATE}</td>
                    </tr>
                `;
            });
        }
    } catch (err) {
        showToast("Failed to fetch database change audits log.", "danger");
    }
}

async function ensureAdminSelectLists() {
    if (state.courses.length === 0 || state.departments.length === 0) {
        const listData = await apiFetch('/api/admin/select-lists');
        state.courses = listData.courses;
        state.departments = listData.departments;
    }
}

async function loadAdminReports() {
    try {
        await ensureAdminSelectLists();
        const courseSelect = document.getElementById('admin-report-course');
        const selected = courseSelect.value;
        courseSelect.innerHTML = '<option value="">All Courses</option>';
        state.courses.forEach(c => {
            courseSelect.innerHTML += `<option value="${c.COURSE_ID}">${c.COURSE_NAME}</option>`;
        });
        courseSelect.value = selected;

        if (state.currentAdminReport.rows.length === 0) {
            await loadAdminAttendanceReport();
        }
    } catch (err) {
        showToast("Failed to initialize academic reports.", "danger");
    }
}

function buildAdminReportQuery(includeGrade = false) {
    const params = new URLSearchParams();
    const courseId = document.getElementById('admin-report-course').value;
    const semester = document.getElementById('admin-report-semester').value;
    const month = document.getElementById('admin-report-month').value;
    const grade = document.getElementById('admin-report-grade').value;

    if (courseId) params.set('courseId', courseId);
    if (semester) params.set('semester', semester);
    if (month) params.set('month', month);
    if (includeGrade && grade) params.set('grade', grade);
    return params.toString();
}

async function loadAdminAttendanceReport() {
    try {
        const query = buildAdminReportQuery(false);
        const rows = await apiFetch(`/api/admin/reports/attendance${query ? `?${query}` : ''}`);
        state.currentAdminReport = { type: 'attendance', rows };
        renderAdminAttendanceReport(rows);
        document.getElementById('admin-attendance-report-panel').classList.remove('d-none');
        document.getElementById('admin-results-report-panel').classList.add('d-none');
    } catch (err) {
        showToast("Failed to load attendance report.", "danger");
    }
}

function renderAdminAttendanceReport(rows) {
    const tbody = document.getElementById('admin-attendance-report-body');
    tbody.innerHTML = '';

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="text-center text-muted py-3">No attendance rows found for the selected filters.</td></tr>`;
        return;
    }

    rows.forEach(r => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${r.ROLL_NO}</strong></td>
                <td>${r.FULL_NAME}</td>
                <td>${r.COURSE_NAME}</td>
                <td>Semester ${r.SEMESTER}</td>
                <td>${r.SUBJECT_NAME}</td>
                <td>${r.TOTAL_CLASSES}</td>
                <td>${r.PRESENT_CLASSES}</td>
                <td>${r.ABSENT_CLASSES}</td>
                <td><span class="badge bg-primary">${r.ATTENDANCE_PERCENT}%</span></td>
            </tr>
        `;
    });
}

async function loadAdminResultReport() {
    try {
        const query = buildAdminReportQuery(true);
        const rows = await apiFetch(`/api/admin/reports/results${query ? `?${query}` : ''}`);
        state.currentAdminReport = { type: 'results', rows };
        renderAdminResultReport(rows);
        document.getElementById('admin-results-report-panel').classList.remove('d-none');
        document.getElementById('admin-attendance-report-panel').classList.add('d-none');
    } catch (err) {
        showToast("Failed to load result report.", "danger");
    }
}

function renderAdminResultReport(rows) {
    const tbody = document.getElementById('admin-results-report-body');
    tbody.innerHTML = '';

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="10" class="text-center text-muted py-3">No result rows found for the selected filters.</td></tr>`;
        return;
    }

    rows.forEach(r => {
        const gradeClass = r.GRADE === 'F' ? 'bg-danger' : 'bg-success';
        tbody.innerHTML += `
            <tr>
                <td><strong>${r.ROLL_NO}</strong></td>
                <td>${r.FULL_NAME}</td>
                <td>${r.COURSE_NAME}</td>
                <td>Semester ${r.SEMESTER}</td>
                <td>${r.SUBJECT_NAME}</td>
                <td>${r.INTERNAL_MARKS}</td>
                <td>${r.EXTERNAL_MARKS}</td>
                <td>${r.TOTAL_MARKS}</td>
                <td>${r.PERCENTAGE}%</td>
                <td><span class="badge ${gradeClass}">${r.GRADE}</span></td>
            </tr>
        `;
    });
}

function exportAdminReportCSV() {
    const { type, rows } = state.currentAdminReport;
    if (!rows.length) {
        showToast("Load a report before exporting.", "warning");
        return;
    }

    const headers = type === 'attendance'
        ? ['Roll No', 'Student', 'Course', 'Semester', 'Subject', 'Total Classes', 'Present', 'Absent', 'Attendance Percent']
        : ['Roll No', 'Student', 'Course', 'Semester', 'Subject', 'Internal', 'External', 'Total', 'Percent', 'Grade'];

    const csvRows = rows.map(r => {
        const values = type === 'attendance'
            ? [r.ROLL_NO, r.FULL_NAME, r.COURSE_NAME, `Semester ${r.SEMESTER}`, r.SUBJECT_NAME, r.TOTAL_CLASSES, r.PRESENT_CLASSES, r.ABSENT_CLASSES, `${r.ATTENDANCE_PERCENT}%`]
            : [r.ROLL_NO, r.FULL_NAME, r.COURSE_NAME, `Semester ${r.SEMESTER}`, r.SUBJECT_NAME, r.INTERNAL_MARKS, r.EXTERNAL_MARKS, r.TOTAL_MARKS, `${r.PERCENTAGE}%`, r.GRADE];
        return values.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = `data:text/csv;charset=utf-8,${headers.join(',')}\n${csvRows.join('\n')}`;
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `GEC_${type === 'attendance' ? 'Attendance' : 'Result'}_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}


// --- TEACHER PORTAL MODULES ---
async function loadTeacherDashboard() {
    try {
        const stats = await apiFetch('/api/teacher/dashboard');
        document.getElementById('teacher-stat-classes').innerText = stats.classesCount;
        document.getElementById('teacher-stat-students').innerText = stats.studentsCount;
        
        const container = document.getElementById('teacher-subject-performance');
        container.innerHTML = '';
        
        if (stats.performance.length === 0) {
            container.innerHTML = `<p class="text-muted text-center my-3">No score metrics compiled yet in this department.</p>`;
        } else {
            stats.performance.forEach(p => {
                const score = p.AVG_SCORE || 0;
                container.innerHTML += `
                    <div class="mb-3">
                        <div class="d-flex justify-content-between mb-1">
                            <span class="fw-semibold">${p.SUBJECT_NAME}</span>
                            <span class="text-primary fw-bold">${score}% Class Avg</span>
                        </div>
                        <div class="progress" style="height: 10px;">
                            <div class="progress-bar bg-primary" role="progressbar" style="width: ${score}%" aria-valuenow="${score}" aria-valuemin="0" aria-valuemax="100"></div>
                        </div>
                    </div>
                `;
            });
        }
    } catch (err) {
        showToast("Failed to fetch teacher dashboard statistics.", "danger");
    }
}

// Dropdown filters for attendance selection
async function initTeacherAttendanceFilters() {
    try {
        const subjects = await apiFetch('/api/teacher/subjects');
        const select = document.getElementById('attendance-subject-select');
        select.innerHTML = '';
        subjects.forEach(s => {
            select.innerHTML += `<option value="${s.SUBJECT_ID}">${s.SUBJECT_NAME} (${s.COURSE_NAME})</option>`;
        });
        
        // Set default date
        document.getElementById('attendance-date-input').value = new Date().toISOString().slice(0, 10);
        document.getElementById('attendance-sheet-panel').classList.add('d-none');
    } catch (err) {
        showToast("Failed to fetch subject list.", "danger");
    }
}

// Query student list for selected filters
async function loadAttendanceGrid(e) {
    e.preventDefault();
    const subjectId = document.getElementById('attendance-subject-select').value;
    const date = document.getElementById('attendance-date-input').value;
    
    try {
        const roster = await apiFetch(`/api/teacher/students/${subjectId}`);
        const attendance = await apiFetch(`/api/teacher/attendance/${subjectId}/${date}`);
        
        const tbody = document.getElementById('attendance-sheet-table-body');
        tbody.innerHTML = '';
        
        if (roster.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-3">No student registrations found for this course.</td></tr>`;
            document.getElementById('btn-save-attendance').classList.add('d-none');
        } else {
            roster.forEach(r => {
                const currentRecord = attendance.find(a => a.STUDENT_ID == r.STUDENT_ID);
                const status = currentRecord ? currentRecord.STATUS : 'Present';
                
                tbody.innerHTML += `
                    <tr data-student-id="${r.STUDENT_ID}">
                        <td><strong>${r.ROLL_NO}</strong></td>
                        <td>${r.FULL_NAME}</td>
                        <td>Semester ${r.SEMESTER}</td>
                        <td>
                            <select class="form-select form-select-sm status-selector">
                                <option value="Present" ${status === 'Present' ? 'selected' : ''}>Present</option>
                                <option value="Absent" ${status === 'Absent' ? 'selected' : ''}>Absent</option>
                            </select>
                        </td>
                    </tr>
                `;
            });
            document.getElementById('btn-save-attendance').classList.remove('d-none');
        }
        document.getElementById('attendance-sheet-panel').classList.remove('d-none');
    } catch (err) {
        showToast(err.message, "danger");
    }
}

// Post attendance modifications
async function saveAttendanceGrid() {
    const subjectId = document.getElementById('attendance-subject-select').value;
    const date = document.getElementById('attendance-date-input').value;
    const rows = document.querySelectorAll('#attendance-sheet-table-body tr');
    
    const records = [];
    rows.forEach(row => {
        const studentId = row.dataset.studentId;
        if (studentId) {
            const status = row.querySelector('.status-selector').value;
            records.push({ student_id: Number(studentId), status });
        }
    });
    
    try {
        await apiFetch(`/api/teacher/attendance/${subjectId}/${date}`, {
            method: 'POST',
            body: JSON.stringify({ records })
        });
        showToast("Attendance sheet updated in database successfully.", "success");
    } catch (err) {
        showToast(err.message, "danger");
    }
}

// Dropdown filter for Marks
async function initTeacherMarksFilters() {
    try {
        const subjects = await apiFetch('/api/teacher/subjects');
        const select = document.getElementById('marks-subject-select');
        select.innerHTML = '';
        subjects.forEach(s => {
            select.innerHTML += `<option value="${s.SUBJECT_ID}">${s.SUBJECT_NAME} (${s.COURSE_NAME})</option>`;
        });
        
        document.getElementById('marks-sheet-panel').classList.add('d-none');
    } catch (err) {
        showToast("Failed to fetch subject list.", "danger");
    }
}

// Query Marks sheet
async function loadMarksGrid(e) {
    e.preventDefault();
    const subjectId = document.getElementById('marks-subject-select').value;
    
    try {
        const marksheet = await apiFetch(`/api/teacher/marks/${subjectId}`);
        const tbody = document.getElementById('marks-sheet-table-body');
        tbody.innerHTML = '';
        
        if (marksheet.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-3">No student registrations found for this course.</td></tr>`;
            document.getElementById('btn-save-marks').classList.add('d-none');
        } else {
            marksheet.forEach(r => {
                const intScore = r.INTERNAL_MARKS !== null ? r.INTERNAL_MARKS : '';
                const extScore = r.EXTERNAL_MARKS !== null ? r.EXTERNAL_MARKS : '';
                const totalScore = r.TOTAL_MARKS !== null ? r.TOTAL_MARKS : '0';
                const percentStr = r.PERCENTAGE !== null ? `${r.PERCENTAGE}%` : '0%';
                const gradeStr = r.GRADE || 'F';
                const gradeBadge = gradeStr === 'F' ? 'bg-danger' : 'bg-success';
                
                tbody.innerHTML += `
                    <tr data-student-id="${r.STUDENT_ID}">
                        <td><strong>${r.ROLL_NO}</strong></td>
                        <td>${r.FULL_NAME}</td>
                        <td>
                            <input type="number" class="form-control form-control-sm int-input text-center" min="0" max="30" value="${intScore}" placeholder="Max 30" oninput="calculateTotalScore(this)">
                        </td>
                        <td>
                            <input type="number" class="form-control form-control-sm ext-input text-center" min="0" max="70" value="${extScore}" placeholder="Max 70" oninput="calculateTotalScore(this)">
                        </td>
                        <td><strong class="total-span text-dark">${totalScore}</strong></td>
                        <td><span class="percent-span text-muted">${percentStr}</span></td>
                        <td><span class="badge ${gradeBadge} grade-badge">${gradeStr}</span></td>
                        <td>
                            <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteMarks(${r.STUDENT_ID})">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });
            document.getElementById('btn-save-marks').classList.remove('d-none');
        }
        document.getElementById('marks-sheet-panel').classList.remove('d-none');
    } catch (err) {
        showToast(err.message, "danger");
    }
}

// Instant score total calculator
window.calculateTotalScore = function(input) {
    const row = input.closest('tr');
    const intVal = Number(row.querySelector('.int-input').value) || 0;
    const extVal = Number(row.querySelector('.ext-input').value) || 0;
    
    // Constraint check
    if (intVal > 30 || extVal > 70) {
        showToast("Internal score must not exceed 30, and External must not exceed 70.", "warning");
    }
    
    const total = intVal + extVal;
    row.querySelector('.total-span').innerText = total;
    
    // Simulated live percent
    const pct = Math.round((total / 100) * 100);
    row.querySelector('.percent-span').innerText = `${pct}%`;
    
    // Live grade update
    let grade = 'F';
    if (pct >= 90) grade = 'A+';
    else if (pct >= 80) grade = 'A';
    else if (pct >= 70) grade = 'B+';
    else if (pct >= 60) grade = 'B';
    else if (pct >= 50) grade = 'C';
    else if (pct >= 40) grade = 'D';
    
    const badge = row.querySelector('.grade-badge');
    badge.innerText = grade;
    badge.className = `badge grade-badge ${grade === 'F' ? 'bg-danger' : 'bg-success'}`;
};

// Post marksheet modifications
async function saveMarksGrid() {
    const subjectId = document.getElementById('marks-subject-select').value;
    const rows = document.querySelectorAll('#marks-sheet-table-body tr');
    
    const records = [];
    let validationError = false;
    
    rows.forEach(row => {
        const studentId = row.dataset.studentId;
        if (studentId) {
            const internal = row.querySelector('.int-input').value;
            const external = row.querySelector('.ext-input').value;
            
            if (internal === '' || external === '') return;
            
            const intNum = Number(internal);
            const extNum = Number(external);
            
            if (intNum < 0 || intNum > 30 || extNum < 0 || extNum > 70) {
                validationError = true;
                return;
            }
            
            records.push({
                student_id: Number(studentId),
                internal: intNum,
                external: extNum
            });
        }
    });
    
    if (validationError) {
        showToast("Invalid marks inputs detected. Make sure Internal <= 30 and External <= 70.", "danger");
        return;
    }
    
    try {
        await apiFetch(`/api/teacher/marks/${subjectId}`, {
            method: 'POST',
            body: JSON.stringify({ records })
        });
        showToast("Marks updated. Automated grade calculations completed by triggers.", "success");
        // Reload to sync calculations from DB
        loadMarksGrid({ preventDefault: () => {} });
    } catch (err) {
        showToast(err.message, "danger");
    }
}

window.deleteMarks = async function(studentId) {
    const subjectId = document.getElementById('marks-subject-select').value;
    if (!subjectId || !studentId) return;
    if (!confirm("Delete this student's marks for the selected subject? The calculated result row will also be removed.")) return;

    try {
        await apiFetch(`/api/teacher/marks/${subjectId}/${studentId}`, { method: 'DELETE' });
        showToast("Marks deleted for the selected subject.", "success");
        loadMarksGrid({ preventDefault: () => {} });
    } catch (err) {
        showToast(err.message, "danger");
    }
};

// Compile report card filters loading
async function initTeacherReportcardFilters() {
    try {
        const students = await apiFetch('/api/teacher/department-students');
        const select = document.getElementById('reportcard-student-select');
        select.innerHTML = '<option value="">-- Select Student --</option>';
        students.forEach(s => {
            select.innerHTML += `<option value="${s.STUDENT_ID}">${s.FULL_NAME} (${s.ROLL_NO})</option>`;
        });
        document.getElementById('report-card-workspace').classList.add('d-none');
    } catch (err) {
        showToast("Failed to load student directory list.", "danger");
    }
}

// Trigger stored procedures to compile report cards
async function compileReportCard(e) {
    e.preventDefault();
    const studentId = document.getElementById('reportcard-student-select').value;
    const semester = document.getElementById('reportcard-semester-select').value;
    
    if (!studentId) {
        showToast("Select a student first.", "warning");
        return;
    }
    
    try {
        // 1. Run stored procedure GENERATE_REPORT_CARD
        await apiFetch(`/api/teacher/reportcard/${studentId}/${semester}`, { method: 'POST' });
        showToast("Stored procedure executed. Transcript compiled using cursors and triggers.", "success");
        
        // 2. Query results and load PDF paper
        const data = await apiFetch(`/api/teacher/reportcard/${studentId}/${semester}`);
        renderTranscriptPaper(data);
        document.getElementById('report-card-workspace').classList.remove('d-none');
    } catch (err) {
        showToast(err.message, "danger");
    }
}

function renderTranscriptPaper(data) {
    // Fill student info
    document.getElementById('rc-student-name').innerText = data.student.FULL_NAME;
    document.getElementById('rc-student-roll').innerText = data.student.ROLL_NO;
    document.getElementById('rc-student-course').innerText = data.student.COURSE_NAME;
    document.getElementById('rc-student-semester').innerText = `Semester ${data.student.SEMESTER}`;
    
    // Loop grades
    const tbody = document.getElementById('rc-grades-table-body');
    tbody.innerHTML = '';
    
    if (data.grades.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No marks logs registered for this student.</td></tr>`;
    } else {
        data.grades.forEach(g => {
            const intVal = g.INTERNAL_MARKS !== null ? g.INTERNAL_MARKS : '-';
            const extVal = g.EXTERNAL_MARKS !== null ? g.EXTERNAL_MARKS : '-';
            const totVal = g.TOTAL_MARKS !== null ? g.TOTAL_MARKS : '-';
            const pctVal = g.PERCENTAGE !== null ? `${g.PERCENTAGE}%` : '-';
            const gradeVal = g.GRADE || 'F';
            const gradeColor = gradeVal === 'F' ? 'text-danger' : 'text-success';
            
            tbody.innerHTML += `
                <tr>
                    <td><strong>${g.SUBJECT_NAME}</strong></td>
                    <td>${g.MAX_MARKS}</td>
                    <td>${intVal}</td>
                    <td>${extVal}</td>
                    <td>${totVal}</td>
                    <td class="fw-bold ${gradeColor}">${gradeVal}</td>
                </tr>
            `;
        });
    }
    
    // Fill overall values
    if (data.summary) {
        document.getElementById('rc-attendance-percent').innerText = `${data.summary.ATTEND_PERCENT}%`;
        document.getElementById('rc-overall-percent').innerText = `${data.summary.TOTAL_PERCENT}%`;
        document.getElementById('rc-overall-grade').innerText = data.summary.OVERALL_GRADE;
        document.getElementById('rc-remarks').innerText = data.summary.REMARKS;
    } else {
        document.getElementById('rc-attendance-percent').innerText = 'N/A';
        document.getElementById('rc-overall-percent').innerText = 'N/A';
        document.getElementById('rc-overall-grade').innerText = 'N/A';
        document.getElementById('rc-remarks').innerText = 'Transcript compiled but summary record is missing.';
    }
}

function printReportPaper(paperId) {
    const paper = document.getElementById(paperId);
    if (!paper) return;
    paper.classList.add('print-target');
    window.print();
    setTimeout(() => paper.classList.remove('print-target'), 250);
}

function downloadReportCardPDF(paperId, filePrefix) {
    const paper = document.getElementById(paperId);
    if (!paper) return;

    const roll = paper.querySelector('[id$="roll"]')?.innerText || 'Student';
    const semester = paper.querySelector('[id$="semester"], [id$="semester-span"]')?.innerText || 'Semester';
    const fileName = `${filePrefix}_${roll.replace(/\s+/g, '_')}_${semester.replace(/\s+/g, '_')}.pdf`;

    if (typeof html2pdf === 'undefined') {
        showToast("PDF library unavailable. Opening print dialog instead.", "warning");
        printReportPaper(paperId);
        return;
    }

    const options = {
        margin: 0.35,
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(options).from(paper).save();
    showToast("PDF download started.", "success");
}


// --- STUDENT PORTAL MODULES ---
async function loadStudentDashboard() {
    try {
        const data = await apiFetch('/api/student/dashboard');
        
        // Render Profile
        document.getElementById('student-profile-name').innerText = data.profile.FULL_NAME;
        document.getElementById('student-profile-roll').innerText = data.profile.ROLL_NO;
        document.getElementById('student-profile-course').innerText = data.profile.COURSE_NAME;
        document.getElementById('student-profile-semester').innerText = `Semester ${data.profile.SEMESTER}`;
        document.getElementById('student-profile-email').innerText = data.profile.EMAIL;
        document.getElementById('student-profile-phone').innerText = data.profile.PHONE;
        document.getElementById('student-profile-address').innerText = data.profile.ADDRESS;
        document.getElementById('student-profile-dob').innerText = data.profile.DOB;
        
        // Attendance circular fill
        document.getElementById('student-stat-attendance-percent').innerText = `${data.attendancePercent}%`;
        document.getElementById('student-stat-attendance-count').innerText = `${data.attendancePresent}/${data.attendanceTotal} Days`;
        
        const circle = document.getElementById('student-attendance-circle');
        const offset = 283 - (283 * data.attendancePercent / 100);
        circle.style.strokeDashoffset = offset;
        
        // Grades summary
        if (data.reportCardSummary) {
            document.getElementById('student-stat-overall-grade').innerText = data.reportCardSummary.OVERALL_GRADE;
            document.getElementById('student-stat-overall-percent').innerText = `Percentage: ${data.reportCardSummary.TOTAL_PERCENT}%`;
        } else {
            document.getElementById('student-stat-overall-grade').innerText = '-';
            document.getElementById('student-stat-overall-percent').innerText = `No Compiled Report`;
        }
        
        const tbody = document.getElementById('student-grades-table-body');
        tbody.innerHTML = '';
        if (data.grades.length === 0) {
            tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted">No marks recorded.</td></tr>`;
        } else {
            data.grades.forEach(g => {
                const color = g.GRADE === 'F' ? 'text-danger' : 'text-success';
                tbody.innerHTML += `
                    <tr>
                        <td><strong>${g.SUBJECT_NAME}</strong></td>
                        <td>${g.PERCENTAGE}%</td>
                        <td class="fw-bold ${color}">${g.GRADE}</td>
                    </tr>
                `;
            });
        }
    } catch (err) {
        showToast("Failed to load student profile summaries.", "danger");
    }
}

function initStudentReportcardFilters() {
    document.getElementById('student-report-card-workspace').classList.add('d-none');
}

async function loadStudentReportCard(e) {
    e.preventDefault();
    const semester = document.getElementById('student-rc-semester-select').value;
    
    try {
        const data = await apiFetch(`/api/student/reportcard/${semester}`);
        
        // Bind printable page
        document.getElementById('student-rc-name').innerText = data.student.FULL_NAME;
        document.getElementById('student-rc-roll').innerText = data.student.ROLL_NO;
        document.getElementById('student-rc-course').innerText = data.student.COURSE_NAME;
        document.getElementById('student-rc-semester-span').innerText = `Semester ${data.student.SEMESTER}`;
        
        const tbody = document.getElementById('student-rc-grades-table-body');
        tbody.innerHTML = '';
        
        data.grades.forEach(g => {
            const intVal = g.INTERNAL_MARKS !== null ? g.INTERNAL_MARKS : '-';
            const extVal = g.EXTERNAL_MARKS !== null ? g.EXTERNAL_MARKS : '-';
            const totVal = g.TOTAL_MARKS !== null ? g.TOTAL_MARKS : '-';
            const pctVal = g.PERCENTAGE !== null ? `${g.PERCENTAGE}%` : '-';
            const gradeVal = g.GRADE || 'F';
            const gradeColor = gradeVal === 'F' ? 'text-danger' : 'text-success';
            
            tbody.innerHTML += `
                <tr>
                    <td><strong>${g.SUBJECT_NAME}</strong></td>
                    <td>${g.MAX_MARKS}</td>
                    <td>${intVal}</td>
                    <td>${extVal}</td>
                    <td>${totVal}</td>
                    <td class="fw-bold ${gradeColor}">${gradeVal}</td>
                </tr>
            `;
        });
        
        if (data.summary) {
            document.getElementById('student-rc-attendance-percent').innerText = `${data.summary.ATTEND_PERCENT}%`;
            document.getElementById('student-rc-overall-percent').innerText = `${data.summary.TOTAL_PERCENT}%`;
            document.getElementById('student-rc-overall-grade').innerText = data.summary.OVERALL_GRADE;
            document.getElementById('student-rc-remarks').innerText = data.summary.REMARKS;
        } else {
            document.getElementById('student-rc-attendance-percent').innerText = 'N/A';
            document.getElementById('student-rc-overall-percent').innerText = 'N/A';
            document.getElementById('student-rc-overall-grade').innerText = 'N/A';
            document.getElementById('student-rc-remarks').innerText = 'No official summary generated. Contact course faculty.';
        }
        
        document.getElementById('student-report-card-workspace').classList.remove('d-none');
    } catch (err) {
        showToast("No official report card has been compiled for this semester yet.", "warning");
    }
}
