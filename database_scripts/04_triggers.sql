-- =========================================================
-- Student Management System Database Program Units
-- Script 04: Creating Triggers
-- =========================================================

-- 1. TRIGGER: AUTO_TOTAL_MARKS_TRG
-- Before inserting or updating marks, compute the sum of internal and external scores.
CREATE OR REPLACE TRIGGER AUTO_TOTAL_MARKS_TRG
BEFORE INSERT OR UPDATE ON MARKS
FOR EACH ROW
BEGIN
    :NEW.TOTAL_MARKS := :NEW.INTERNAL_MARKS + :NEW.EXTERNAL_MARKS;
END;
/

-- 2. TRIGGER: AUTO_GRADE_CALC_TRG
-- Before result rows are inserted/updated, assign the letter grade from the percentage.
CREATE OR REPLACE TRIGGER AUTO_GRADE_CALC_TRG
BEFORE INSERT OR UPDATE OF PERCENTAGE ON RESULTS
FOR EACH ROW
BEGIN
    :NEW.GRADE := CALCULATE_GRADE(:NEW.PERCENTAGE);
END;
/

-- 3. TRIGGER: AUTO_UPDATE_PERCENTAGE_TRG
-- After inserting or updating marks, compute percentage and upsert RESULTS.
CREATE OR REPLACE TRIGGER AUTO_UPDATE_PERCENTAGE_TRG
AFTER INSERT OR UPDATE ON MARKS
FOR EACH ROW
DECLARE
    v_max_marks  NUMBER;
    v_percent    NUMBER(5,2);
BEGIN
    -- Query subject boundaries
    SELECT MAX_MARKS INTO v_max_marks 
    FROM SUBJECTS 
    WHERE SUBJECT_ID = :NEW.SUBJECT_ID;

    -- Calculate percent using function
    v_percent := CALCULATE_PERCENTAGE(:NEW.INTERNAL_MARKS + :NEW.EXTERNAL_MARKS, v_max_marks);

    -- Merge records into RESULTS table
    MERGE INTO RESULTS r
    USING DUAL
    ON (r.STUDENT_ID = :NEW.STUDENT_ID AND r.SUBJECT_ID = :NEW.SUBJECT_ID)
    WHEN MATCHED THEN
        UPDATE SET r.PERCENTAGE = v_percent
    WHEN NOT MATCHED THEN
        INSERT (STUDENT_ID, SUBJECT_ID, PERCENTAGE, GRADE)
        VALUES (:NEW.STUDENT_ID, :NEW.SUBJECT_ID, v_percent, CALCULATE_GRADE(v_percent));
END;
/

-- 4. TRIGGER: AUDIT_STUDENT_UPDATES_TRG
-- Log audits when student details are modified or deleted.
CREATE OR REPLACE TRIGGER AUDIT_STUDENT_UPDATES_TRG
AFTER UPDATE OR DELETE ON STUDENTS
FOR EACH ROW
DECLARE
    v_action VARCHAR2(10);
BEGIN
    IF UPDATING THEN
        v_action := 'UPDATE';
        INSERT INTO STUDENTS_AUDIT (
            STUDENT_ID, ACTION, OLD_NAME, NEW_NAME, CHANGED_BY, CHANGED_DATE
        ) VALUES (
            :OLD.STUDENT_ID, v_action, :OLD.FULL_NAME, :NEW.FULL_NAME, USER, SYSTIMESTAMP
        );
    ELSIF DELETING THEN
        v_action := 'DELETE';
        INSERT INTO STUDENTS_AUDIT (
            STUDENT_ID, ACTION, OLD_NAME, NEW_NAME, CHANGED_BY, CHANGED_DATE
        ) VALUES (
            :OLD.STUDENT_ID, v_action, :OLD.FULL_NAME, NULL, USER, SYSTIMESTAMP
        );
    END IF;
END;
/
