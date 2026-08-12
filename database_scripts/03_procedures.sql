-- =========================================================
-- Student Management System PL/SQL Program Units
-- Script 03: Creating Stored Procedures
-- =========================================================

-- 1. PROCEDURE: ADD_STUDENT
CREATE OR REPLACE PROCEDURE ADD_STUDENT (
    p_roll_no       IN VARCHAR2,
    p_full_name     IN VARCHAR2,
    p_course_id     IN NUMBER,
    p_semester      IN NUMBER,
    p_email         IN VARCHAR2,
    p_phone         IN VARCHAR2,
    p_address       IN VARCHAR2,
    p_dob           IN DATE,
    p_password      IN VARCHAR2
) IS
BEGIN
    INSERT INTO STUDENTS (
        ROLL_NO, FULL_NAME, COURSE_ID, SEMESTER, EMAIL, PHONE, ADDRESS, DOB, PASSWORD
    ) VALUES (
        p_roll_no, p_full_name, p_course_id, p_semester, p_email, p_phone, p_address, p_dob, p_password
    );
END ADD_STUDENT;
/

-- 2. PROCEDURE: UPDATE_STUDENT
CREATE OR REPLACE PROCEDURE UPDATE_STUDENT (
    p_student_id    IN NUMBER,
    p_full_name     IN VARCHAR2,
    p_course_id     IN NUMBER,
    p_semester      IN NUMBER,
    p_email         IN VARCHAR2,
    p_phone         IN VARCHAR2,
    p_address       IN VARCHAR2,
    p_dob           IN DATE
) IS
BEGIN
    UPDATE STUDENTS SET
        FULL_NAME = p_full_name,
        COURSE_ID = p_course_id,
        SEMESTER  = p_semester,
        EMAIL     = p_email,
        PHONE     = p_phone,
        ADDRESS   = p_address,
        DOB       = p_dob
    WHERE STUDENT_ID = p_student_id;
END UPDATE_STUDENT;
/

-- 3. PROCEDURE: DELETE_STUDENT
CREATE OR REPLACE PROCEDURE DELETE_STUDENT (
    p_student_id    IN NUMBER
) IS
BEGIN
    DELETE FROM STUDENTS WHERE STUDENT_ID = p_student_id;
END DELETE_STUDENT;
/

-- 4. PROCEDURE: GENERATE_REPORT_CARD
-- Compiles individual report card details using cursors and functions
CREATE OR REPLACE PROCEDURE GENERATE_REPORT_CARD (
    p_student_id IN NUMBER,
    p_semester   IN NUMBER
) IS
    -- Cursor: Display Student Result Records
    CURSOR student_result_cursor(cp_student_id NUMBER) IS
        SELECT r.PERCENTAGE, s.MAX_MARKS, (m.INTERNAL_MARKS + m.EXTERNAL_MARKS) AS OBTAINED_MARKS
        FROM RESULTS r
        JOIN MARKS m ON r.STUDENT_ID = m.STUDENT_ID AND r.SUBJECT_ID = m.SUBJECT_ID
        JOIN SUBJECTS s ON r.SUBJECT_ID = s.SUBJECT_ID
        WHERE r.STUDENT_ID = cp_student_id;

    v_total_max         NUMBER := 0;
    v_total_obtained    NUMBER := 0;
    v_subject_count     NUMBER := 0;
    v_overall_percent   NUMBER(5,2) := 0.00;
    v_overall_grade     VARCHAR2(2);
    v_attendance_pct    NUMBER(5,2) := 0.00;
    v_remarks           VARCHAR2(255);
BEGIN
    -- Open cursor and loop results
    FOR rec IN student_result_cursor(p_student_id) LOOP
        v_total_max := v_total_max + rec.MAX_MARKS;
        v_total_obtained := v_total_obtained + rec.OBTAINED_MARKS;
        v_subject_count := v_subject_count + 1;
    END LOOP;

    -- Calculate overall average percent
    IF v_total_max > 0 THEN
        v_overall_percent := CALCULATE_PERCENTAGE(v_total_obtained, v_total_max);
    ELSE
        v_overall_percent := 0.00;
    END IF;

    -- Calculate overall grade using function
    v_overall_grade := CALCULATE_GRADE(v_overall_percent);

    -- Calculate attendance percentage using function
    v_attendance_pct := CALCULATE_ATTENDANCE_PERCENTAGE(p_student_id, p_semester);

    -- Formulate remarks based on grade
    IF v_overall_grade = 'A+' THEN
        v_remarks := 'Outstanding academic performance. Keep it up!';
    ELSIF v_overall_grade = 'A' THEN
        v_remarks := 'Excellent performance. Keep working hard.';
    ELSIF v_overall_grade = 'B+' OR v_overall_grade = 'B' THEN
        v_remarks := 'Good progress. Steady academic achievement.';
    ELSIF v_overall_grade = 'C' OR v_overall_grade = 'D' THEN
        v_remarks := 'Pass grade. Needs improvement in core subjects.';
    ELSE
        v_remarks := 'Academic fail. Consult your course tutor immediately.';
    END IF;

    -- Upsert (MERGE) report card details
    MERGE INTO REPORT_CARDS rc
    USING DUAL
    ON (rc.STUDENT_ID = p_student_id AND rc.SEMESTER = p_semester)
    WHEN MATCHED THEN
        UPDATE SET rc.OVERALL_GRADE = v_overall_grade,
                   rc.TOTAL_PERCENT = v_overall_percent,
                   rc.ATTEND_PERCENT = v_attendance_pct,
                   rc.REMARKS = v_remarks,
                   rc.GENERATED_DATE = SYSDATE
    WHEN NOT MATCHED THEN
        INSERT (STUDENT_ID, SEMESTER, OVERALL_GRADE, TOTAL_PERCENT, ATTEND_PERCENT, REMARKS, GENERATED_DATE)
        VALUES (p_student_id, p_semester, v_overall_grade, v_overall_percent, v_attendance_pct, v_remarks, SYSDATE);
END GENERATE_REPORT_CARD;
/

-- 5. PROCEDURE: DISPLAY_STUDENT_RESULT_RECORDS
-- Returns subject-wise result records through a cursor for a selected student.
CREATE OR REPLACE PROCEDURE DISPLAY_STUDENT_RESULT_RECORDS (
    p_student_id      IN NUMBER,
    p_result_records  OUT SYS_REFCURSOR
) IS
BEGIN
    OPEN p_result_records FOR
        SELECT st.STUDENT_ID,
               st.ROLL_NO,
               st.FULL_NAME,
               c.COURSE_NAME,
               st.SEMESTER,
               sub.SUBJECT_NAME,
               m.INTERNAL_MARKS,
               m.EXTERNAL_MARKS,
               m.TOTAL_MARKS,
               r.PERCENTAGE,
               r.GRADE
        FROM STUDENTS st
        JOIN COURSES c ON st.COURSE_ID = c.COURSE_ID
        JOIN RESULTS r ON st.STUDENT_ID = r.STUDENT_ID
        JOIN SUBJECTS sub ON r.SUBJECT_ID = sub.SUBJECT_ID
        JOIN MARKS m ON m.STUDENT_ID = r.STUDENT_ID AND m.SUBJECT_ID = r.SUBJECT_ID
        WHERE st.STUDENT_ID = p_student_id
        ORDER BY sub.SUBJECT_NAME;
END DISPLAY_STUDENT_RESULT_RECORDS;
/

-- 6. PROCEDURE: GENERATE_CLASS_REPORT
-- Returns a cursor-based class performance report for a course and semester.
CREATE OR REPLACE PROCEDURE GENERATE_CLASS_REPORT (
    p_course_id      IN NUMBER,
    p_semester       IN NUMBER,
    p_class_records  OUT SYS_REFCURSOR
) IS
BEGIN
    OPEN p_class_records FOR
        SELECT st.STUDENT_ID,
               st.ROLL_NO,
               st.FULL_NAME,
               c.COURSE_NAME,
               st.SEMESTER,
               COUNT(r.RESULT_ID) AS SUBJECTS_EVALUATED,
               NVL(ROUND(AVG(r.PERCENTAGE), 2), 0) AS AVERAGE_PERCENTAGE,
               CALCULATE_GRADE(NVL(ROUND(AVG(r.PERCENTAGE), 2), 0)) AS OVERALL_GRADE,
               CALCULATE_ATTENDANCE_PERCENTAGE(st.STUDENT_ID, st.SEMESTER) AS ATTENDANCE_PERCENT
        FROM STUDENTS st
        JOIN COURSES c ON st.COURSE_ID = c.COURSE_ID
        LEFT JOIN RESULTS r ON st.STUDENT_ID = r.STUDENT_ID
        WHERE st.COURSE_ID = p_course_id
          AND st.SEMESTER = p_semester
        GROUP BY st.STUDENT_ID, st.ROLL_NO, st.FULL_NAME, c.COURSE_NAME, st.SEMESTER
        ORDER BY AVERAGE_PERCENTAGE DESC, st.ROLL_NO;
END GENERATE_CLASS_REPORT;
/
