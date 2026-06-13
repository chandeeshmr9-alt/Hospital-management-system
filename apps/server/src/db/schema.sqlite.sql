-- ============================================================
--  Hospital Management System — SQLite Schema
--  Expanded with Inventory, Lab, Staff, and Wards
-- ============================================================

CREATE TABLE IF NOT EXISTS DEPARTMENT (
    department_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    department_name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS DOCTOR (
    doctor_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    specialization  TEXT NOT NULL,
    phone           TEXT NOT NULL,
    department_id   INTEGER NOT NULL,
    FOREIGN KEY (department_id) REFERENCES DEPARTMENT(department_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS PATIENT (
    patient_id  INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    age         INTEGER NOT NULL CHECK (age > 0 AND age < 150),
    gender      TEXT NOT NULL CHECK (gender IN ('Male','Female','Other')),
    phone       TEXT NOT NULL,
    address     TEXT
);

CREATE TABLE IF NOT EXISTS APPOINTMENT (
    appointment_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_date TEXT NOT NULL,
    status           TEXT NOT NULL DEFAULT 'Scheduled'
                     CHECK (status IN ('Scheduled','Completed','Cancelled','No-Show')),
    patient_id       INTEGER NOT NULL,
    doctor_id        INTEGER NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES DOCTOR(doctor_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS APPOINTMENT_DETAIL (
    detail_id          INTEGER NOT NULL,
    appointment_id     INTEGER NOT NULL,
    consultation_fee   REAL NOT NULL CHECK (consultation_fee >= 0),
    remarks            TEXT,
    PRIMARY KEY (appointment_id, detail_id),
    FOREIGN KEY (appointment_id) REFERENCES APPOINTMENT(appointment_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS VITALS (
    vitals_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id     INTEGER NOT NULL,
    heart_rate     INTEGER,
    blood_pressure TEXT,
    temperature    REAL,
    recorded_at    TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS PRESCRIPTION (
    prescription_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_id    INTEGER NOT NULL,
    medication_name   TEXT NOT NULL,
    dosage            TEXT NOT NULL,
    frequency         TEXT NOT NULL,
    duration          TEXT,
    FOREIGN KEY (appointment_id) REFERENCES APPOINTMENT(appointment_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS APP_USER (
    user_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    full_name     TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'Viewer'
                  CHECK (role IN ('Admin','Doctor','Viewer')),
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_doctor_dept   ON DOCTOR(department_id);
CREATE INDEX IF NOT EXISTS idx_appt_patient  ON APPOINTMENT(patient_id);
CREATE INDEX IF NOT EXISTS idx_appt_doctor   ON APPOINTMENT(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appt_date     ON APPOINTMENT(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appt_status   ON APPOINTMENT(status);
CREATE INDEX IF NOT EXISTS idx_patient_name  ON PATIENT(name);
CREATE INDEX IF NOT EXISTS idx_doctor_name   ON DOCTOR(name);

-- ─────────────────────────────────────────
--  New Tables for Expansion
-- ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS INVENTORY (
    item_id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    category       TEXT NOT NULL,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    unit_price     REAL NOT NULL DEFAULT 0,
    expiry_date    TEXT,
    last_restock   TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS LAB_REPORT (
    report_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id   INTEGER NOT NULL,
    test_name    TEXT NOT NULL,
    result       TEXT,
    test_date    TEXT NOT NULL DEFAULT (date('now')),
    doctor_id    INTEGER NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES DOCTOR(doctor_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS STAFF (
    staff_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('Nurse','Technician','Receptionist','Admin','Other')),
    phone         TEXT,
    department_id INTEGER,
    FOREIGN KEY (department_id) REFERENCES DEPARTMENT(department_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS WARD (
    ward_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    ward_name    TEXT NOT NULL UNIQUE,
    ward_type    TEXT NOT NULL CHECK (ward_type IN ('General','ICU','Emergency','Pediatric','Maternity')),
    total_beds   INTEGER NOT NULL DEFAULT 0,
    available_beds INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS BED_ASSIGNMENT (
    assignment_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    ward_id         INTEGER NOT NULL,
    bed_number      TEXT NOT NULL,
    patient_id      INTEGER NOT NULL,
    admission_date  TEXT NOT NULL DEFAULT (datetime('now')),
    discharge_date  TEXT,
    FOREIGN KEY (ward_id) REFERENCES WARD(ward_id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES PATIENT(patient_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_inv_name      ON INVENTORY(name);
CREATE INDEX IF NOT EXISTS idx_lab_patient   ON LAB_REPORT(patient_id);
CREATE INDEX IF NOT EXISTS idx_staff_role    ON STAFF(role);
CREATE INDEX IF NOT EXISTS idx_bed_ward      ON BED_ASSIGNMENT(ward_id);
CREATE INDEX IF NOT EXISTS idx_bed_patient   ON BED_ASSIGNMENT(patient_id);
