-- =========================================================
-- Student Management System PL/SQL Program Units
-- Script 02: Creating Functions
-- =========================================================

-- 1. FUNCTION: CALCULATE_PERCENTAGE
CREATE OR REPLACE FUNCTION CALCULATE_PERCENTAGE (
    p_obtained IN NUMBER,
    p_max      IN NUMBER
) RETURN NUMBER IS
BEGIN
    IF p_max <= 0 THEN
        RETURN 0;
    END IF;
    RETURN ROUND((p_obtained / p_max) * 100, 2);
END CALCULATE_PERCENTAGE;
/

-- 2. FUNCTION: CALCULATE_GRADE
CREATE OR REPLACE FUNCTION CALCULATE_GRADE (
    p_percentage IN NUMBER
) RETURN VARCHAR2 IS
BEGIN
    IF p_percentage >= 90 THEN
        RETURN 'A+';
    ELSIF p_percentage >= 80 THEN
        RETURN 'A';
    ELSIF p_percentage >= 70 THEN
        RETURN 'B+';
    ELSIF p_percentage >= 60 THEN
        RETURN 'B';
    ELSIF p_percentage >= 50 THEN
        RETURN 'C';
    ELSIF p_percentage >= 40 THEN
        RETURN 'D';
    ELSE
        RETURN 'F';
    END IF;
END CALCULATE_GRADE;
/

-- 3. FUNCTION: CALCULATE_ATTENDANCE_PERCENTAGE
CREATE OR REPLACE FUNCTION CALCULATE_ATTENDANCE_PERCENTAGE (
    p_student_id IN NUMBER,
    p_semester   IN NUMBER
) RETURN NUMBER IS
    v_total_days NUMBER := 0;
    v_present_days NUMBER := 0;
    v_attendance_pct NUMBER(5,2) := 0.00;
BEGIN
    -- Count total attendance entries recorded for this student in subjects belonging to the student's course
    SELECT COUNT(*), COUNT(CASE WHEN STATUS = 'Present' THEN 1 END)
    INTO v_total_days, v_present_days
    FROM ATTENDANCE a
    JOIN SUBJECTS s ON a.SUBJECT_ID = s.SUBJECT_ID
    JOIN STUDENTS st ON a.STUDENT_ID = st.STUDENT_ID AND st.COURSE_ID = s.COURSE_ID
    WHERE a.STUDENT_ID = p_student_id AND st.SEMESTER = p_semester;

    IF v_total_days > 0 THEN
        v_attendance_pct := ROUND((v_present_days / v_total_days) * 100, 2);
    ELSE
        v_attendance_pct := 100.00; -- Default if no records are logged yet
    END IF;

    RETURN v_attendance_pct;
END CALCULATE_ATTENDANCE_PERCENTAGE;
/
