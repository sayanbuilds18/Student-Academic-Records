-- =========================================================
-- Student Management System PL/SQL Program Units
-- Script 02: Creating Functions, Triggers, and Procedures
-- =========================================================

-- 1. FUNCTION: CALCULATE_GRADE
CREATE OR REPLACE FUNCTION CALCULATE_GRADE (
    p_percentage IN NUMBER
) RETURN VARCHAR2 IS
    v_grade VARCHAR2(2);
BEGIN
    IF p_percentage >= 90 THEN
        v_grade := 'A';
    ELSIF p_percentage >= 80 THEN
        v_grade := 'B';
    ELSIF p_percentage >= 70 THEN
        v_grade := 'C';
    ELSE
        v_grade := 'F';
    END IF;
    RETURN v_grade;
END CALCULATE_GRADE;
/

-- 2. TRIGGER: AUTO_GRADE_TRIGGER
-- Fires before a insert or update on the MARKS table.
-- Automatically computes the percentage and grade and writes to RESULTS.
CREATE OR REPLACE TRIGGER AUTO_GRADE_TRIGGER
AFTER INSERT OR UPDATE ON MARKS
FOR EACH ROW
DECLARE
    v_max_marks   NUMBER;
    v_percentage  NUMBER(5,2);
    v_grade       VARCHAR2(2);
BEGIN
    -- Get Max Marks for the subject
    SELECT MAX_MARKS INTO v_max_marks 
    FROM SUBJECTS 
    WHERE SUBJECT_ID = :NEW.SUBJECT_ID;
    
    -- Calculate percentage
    IF v_max_marks > 0 THEN
        v_percentage := (:NEW.OBTAINED_MARKS / v_max_marks) * 100;
    ELSE
        v_percentage := 0;
    END IF;
    
    -- Calculate grade using CALCULATE_GRADE function
    v_grade := CALCULATE_GRADE(v_percentage);
    
    -- Upsert results table using MERGE
    MERGE INTO RESULTS r
    USING DUAL
    ON (r.STUDENT_ID = :NEW.STUDENT_ID AND r.SUBJECT_ID = :NEW.SUBJECT_ID)
    WHEN MATCHED THEN
        UPDATE SET r.PERCENTAGE = v_percentage,
                   r.GRADE = v_grade
    WHEN NOT MATCHED THEN
        INSERT (STUDENT_ID, SUBJECT_ID, PERCENTAGE, GRADE)
        VALUES (:NEW.STUDENT_ID, :NEW.SUBJECT_ID, v_percentage, v_grade);
END;
/

-- 3. PROCEDURE: GENERATE_REPORT_CARD
-- Pulls student marks, sums them, calculates semester averages, and inserts into REPORT_CARDS.
CREATE OR REPLACE PROCEDURE GENERATE_REPORT_CARD (
    p_student_id IN NUMBER,
    p_semester   IN NUMBER
) IS
    -- Cursor to select all grades and marks for the given student
    CURSOR student_result_cursor(cp_student_id NUMBER) IS
        SELECT r.PERCENTAGE, s.MAX_MARKS, m.OBTAINED_MARKS
        FROM RESULTS r
        JOIN MARKS m ON r.STUDENT_ID = m.STUDENT_ID AND r.SUBJECT_ID = m.SUBJECT_ID
        JOIN SUBJECTS s ON r.SUBJECT_ID = s.SUBJECT_ID
        WHERE r.STUDENT_ID = cp_student_id;
        
    v_total_max       NUMBER := 0;
    v_total_obtained  NUMBER := 0;
    v_subject_count   NUMBER := 0;
    v_overall_percent NUMBER(5,2) := 0;
    v_overall_grade   VARCHAR2(2);
BEGIN
    -- Loop through the student results cursor
    FOR rec IN student_result_cursor(p_student_id) LOOP
        v_total_max := v_total_max + rec.MAX_MARKS;
        v_total_obtained := v_total_obtained + rec.OBTAINED_MARKS;
        v_subject_count := v_subject_count + 1;
    END LOOP;
    
    -- Prevent division by zero if no marks found
    IF v_total_max > 0 THEN
        v_overall_percent := (v_total_obtained / v_total_max) * 100;
    ELSE
        v_overall_percent := 0;
    END IF;
    
    -- Calculate overall grade using CALCULATE_GRADE
    v_overall_grade := CALCULATE_GRADE(v_overall_percent);
    
    -- Upsert the report card entry
    MERGE INTO REPORT_CARDS rc
    USING DUAL
    ON (rc.STUDENT_ID = p_student_id AND rc.SEMESTER = p_semester)
    WHEN MATCHED THEN
        UPDATE SET rc.OVERALL_GRADE = v_overall_grade,
                   rc.TOTAL_PERCENT = v_overall_percent,
                   rc.GENERATED_DATE = SYSDATE
    WHEN NOT MATCHED THEN
        INSERT (STUDENT_ID, SEMESTER, OVERALL_GRADE, TOTAL_PERCENT, GENERATED_DATE)
        VALUES (p_student_id, p_semester, v_overall_grade, v_overall_percent, SYSDATE);
        
    DBMS_OUTPUT.PUT_LINE('Report Card generated successfully for Student ID: ' || p_student_id);
    DBMS_OUTPUT.PUT_LINE('Total Marks: ' || v_total_obtained || '/' || v_total_max);
    DBMS_OUTPUT.PUT_LINE('Overall Percentage: ' || v_overall_percent || '%');
    DBMS_OUTPUT.PUT_LINE('Overall Grade: ' || v_overall_grade);
END GENERATE_REPORT_CARD;
/
