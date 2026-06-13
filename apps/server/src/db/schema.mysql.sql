-- ============================================================
--  Hospital Management System — MySQL Schema
-- ============================================================
CREATE DATABASE IF NOT EXISTS hospital_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_management;

-- ── DEPARTMENT (Strong) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS DEPARTMENT (
    department_id   INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- ── DOCTOR (Strong) · BELONGS_TO → DEPARTMENT (N:1, total) ─
CREATE TABLE IF NOT EXISTS DOCTOR (
    doctor_id       INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    specialization  VARCHAR(100) NOT NULL,
    phone           VARCHAR(15)  NOT NULL,
    department_id   INT NOT NULL,
    CONSTRAINT fk_doctor_department
        FOREIGN KEY (department_id) REFERENCES DEPARTMENT(department_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ── PATIENT (Strong) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS PATIENT (
    patient_id  INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    age         TINYINT UNSIGNED NOT NULL CHECK (age > 0 AND age < 150),
    gender      ENUM('Male', 'Female', 'Other') NOT NULL,
    phone       VARCHAR(15) NOT NULL,
    address     TEXT
) ENGINE=InnoDB;

-- ── APPOINTMENT (Strong) · BOOKS → PATIENT · HAS → DOCTOR ─
CREATE TABLE IF NOT EXISTS APPOINTMENT (
    appointment_id   INT AUTO_INCREMENT PRIMARY KEY,
    appointment_date DATE NOT NULL,
    status           ENUM('Scheduled','Completed','Cancelled','No-Show') NOT NULL DEFAULT 'Scheduled',
    patient_id       INT NOT NULL,
    doctor_id        INT NOT NULL,
    CONSTRAINT fk_appt_patient
        FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_appt_doctor
        FOREIGN KEY (doctor_id) REFERENCES DOCTOR(doctor_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ── APPOINTMENT_DETAIL (Weak) · identifying owner APPOINTMENT
CREATE TABLE IF NOT EXISTS APPOINTMENT_DETAIL (
    detail_id          INT NOT NULL,
    appointment_id     INT NOT NULL,
    consultation_fee   DECIMAL(10,2) NOT NULL CHECK (consultation_fee >= 0),
    remarks            TEXT,
    PRIMARY KEY (appointment_id, detail_id),
    CONSTRAINT fk_detail_appointment
        FOREIGN KEY (appointment_id) REFERENCES APPOINTMENT(appointment_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS VITALS (
    vitals_id      INT AUTO_INCREMENT PRIMARY KEY,
    patient_id     INT NOT NULL,
    heart_rate     INT,
    blood_pressure VARCHAR(20),
    temperature    DECIMAL(4,1),
    recorded_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vitals_patient
        FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS PRESCRIPTION (
    prescription_id   INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id    INT NOT NULL,
    medication_name   VARCHAR(200) NOT NULL,
    dosage            VARCHAR(100) NOT NULL,
    frequency         VARCHAR(100) NOT NULL,
    duration          VARCHAR(100),
    CONSTRAINT fk_prescription_appointment
        FOREIGN KEY (appointment_id) REFERENCES APPOINTMENT(appointment_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── APP_USER (auth infrastructure — outside the domain ER) ─
CREATE TABLE IF NOT EXISTS APP_USER (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(120) NOT NULL UNIQUE,
    full_name     VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('Admin','Doctor','Viewer') NOT NULL DEFAULT 'Viewer',
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Indexes ──────────────────────────────────────────────
CREATE INDEX idx_doctor_dept   ON DOCTOR(department_id);
CREATE INDEX idx_appt_patient  ON APPOINTMENT(patient_id);
CREATE INDEX idx_appt_doctor   ON APPOINTMENT(doctor_id);
CREATE INDEX idx_appt_date     ON APPOINTMENT(appointment_date);
CREATE INDEX idx_appt_status   ON APPOINTMENT(status);
CREATE INDEX idx_patient_name  ON PATIENT(name);
CREATE INDEX idx_doctor_name   ON DOCTOR(name);

-- ─────────────────────────────────────────
--  New Tables for Expansion
-- ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS INVENTORY (
    item_id        INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(200) NOT NULL,
    category       VARCHAR(100) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    unit_price     DECIMAL(10,2) NOT NULL DEFAULT 0,
    expiry_date    DATE,
    last_restock   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS LAB_REPORT (
    report_id    INT AUTO_INCREMENT PRIMARY KEY,
    patient_id   INT NOT NULL,
    test_name    VARCHAR(200) NOT NULL,
    result       TEXT,
    test_date    DATE NOT NULL,
    doctor_id    INT NOT NULL,
    CONSTRAINT fk_lab_patient
        FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id) ON DELETE CASCADE,
    CONSTRAINT fk_lab_doctor
        FOREIGN KEY (doctor_id) REFERENCES DOCTOR(doctor_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS STAFF (
    staff_id      INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    role          ENUM('Nurse','Technician','Receptionist','Admin','Other') NOT NULL,
    phone         VARCHAR(15),
    department_id INT,
    CONSTRAINT fk_staff_department
        FOREIGN KEY (department_id) REFERENCES DEPARTMENT(department_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS WARD (
    ward_id      INT AUTO_INCREMENT PRIMARY KEY,
    ward_name    VARCHAR(100) NOT NULL UNIQUE,
    ward_type    ENUM('General','ICU','Emergency','Pediatric','Maternity') NOT NULL,
    total_beds   INT NOT NULL DEFAULT 0,
    available_beds INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS BED_ASSIGNMENT (
    assignment_id   INT AUTO_INCREMENT PRIMARY KEY,
    ward_id         INT NOT NULL,
    bed_number      VARCHAR(10) NOT NULL,
    patient_id      INT NOT NULL,
    admission_date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    discharge_date  DATETIME,
    CONSTRAINT fk_bed_ward
        FOREIGN KEY (ward_id) REFERENCES WARD(ward_id) ON DELETE CASCADE,
    CONSTRAINT fk_bed_patient
        FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_inv_name      ON INVENTORY(name);
CREATE INDEX idx_lab_patient   ON LAB_REPORT(patient_id);
CREATE INDEX idx_staff_role    ON STAFF(role);
CREATE INDEX idx_bed_ward      ON BED_ASSIGNMENT(ward_id);
CREATE INDEX idx_bed_patient   ON BED_ASSIGNMENT(patient_id);
