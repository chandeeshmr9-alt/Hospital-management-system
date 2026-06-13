// ============================================================
//  Schema bootstrap + first-run seeding (engine-aware)
// ============================================================
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { getDb, DB_CLIENT } from './connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function ensureSchema(db) {
  const exists = await db.tableExists('DEPARTMENT');
  if (exists) return;
  const file = DB_CLIENT === 'mysql' ? 'schema.mysql.sql' : 'schema.sqlite.sql';
  const sql = fs.readFileSync(path.join(__dirname, file), 'utf8');
  await db.exec(sql);
  console.log(`  ↳ schema applied (${file})`);
}

const DEPARTMENTS = ['General Practice', 'Emergency Care', 'Pediatrics', 'Psychiatry', 'Diagnostic Imaging'];

const DOCTORS = [
  ['Dr. Sarah Mitchell', 'General Practitioner', '9900110011', 1],
  ['Dr. James Wilson', 'ER Specialist', '9900220022', 2],
  ['Dr. Elena Rodriguez', 'Pediatrician', '9900330033', 3],
  ['Dr. Michael Chen', 'Psychiatrist', '9900440044', 4],
  ['Dr. David Brooks', 'Radiologist', '9900550055', 5],
];

const PATIENTS = [
  ['Arthur Morgan', 38, 'Male', '8811223344', 'Valencia Street, SF'],
  ['Sadie Adler', 29, 'Female', '8822334455', 'Lombard Street, SF'],
  ['Charles Smith', 32, 'Male', '8833445566', 'Mission District, SF'],
  ['Abigail Roberts', 25, 'Female', '8844556677', 'Sunset Blvd, SF'],
  ['John Marston', 42, 'Male', '8855667788', 'Noe Valley, SF'],
];

const VITALS = [
  [1, 72, '120/80', 36.6],
  [2, 85, '135/90', 37.2],
  [3, 68, '118/75', 36.5],
  [5, 92, '145/95', 38.1],
];

const APPOINTMENTS = [
  ['2026-06-01', 'Scheduled', 1, 1],
  ['2026-06-02', 'Completed', 2, 2],
  ['2026-06-03', 'Scheduled', 3, 3],
  ['2026-05-28', 'Completed', 4, 4],
  ['2026-05-30', 'Cancelled', 5, 5],
];

const PRESCRIPTIONS = [
  [2, 'Amoxicillin', '500mg', 'Twice daily', '7 days'],
  [4, 'Sertraline', '50mg', 'Once daily', '30 days'],
];

const DETAILS = [
  [1, 2, 150.0, 'Patient has severe sore throat. Prescribed antibiotics.'],
  [1, 4, 200.0, 'Anxiety follow-up. Continuing current dosage.'],
  [1, 5, 0.0, 'Patient canceled due to emergency.'],
];

const INVENTORY = [
  ['Amoxicillin', 'Antibiotic', 500, 12.5, '2027-12-31'],
  ['Paracetamol', 'Analgesic', 1000, 5.0, '2026-06-30'],
  ['Sertraline', 'Antidepressant', 200, 45.0, '2028-01-15'],
  ['Insulin Pen', 'Diabetic Care', 50, 120.0, '2026-12-31'],
  ['Surgical Masks', 'Protective Gear', 5000, 0.5, '2030-01-01'],
];

const LAB_REPORTS = [
  [1, 'Blood Work (Complete)', 'Normal levels across all markers.', '2026-06-01', 1],
  [2, 'Chest X-Ray', 'Minor congestion in lower left lobe.', '2026-06-02', 2],
  [3, 'Glucose Tolerance', 'Borderline elevated; follow-up required.', '2026-06-03', 3],
];

const STAFF = [
  ['Nurse Ratched', 'Nurse', '555-0101', 1],
  ['Tech Tim', 'Technician', '555-0102', 5],
  ['Admin Alice', 'Receptionist', '555-0103', 2],
];

const WARDS = [
  ['General Ward A', 'General', 20, 15],
  ['ICU North', 'ICU', 10, 2],
  ['Emergency Room', 'Emergency', 15, 8],
];

const BED_ASSIGNMENTS = [
  [1, 'A-101', 1, '2026-06-01', null],
  [2, 'ICU-01', 2, '2026-06-02', null],
];

async function seedIfEmpty(db) {
  const row = await db.get('SELECT COUNT(*) AS c FROM DEPARTMENT');
  if (row && Number(row.c) > 0) return;

  for (const name of DEPARTMENTS)
    await db.run('INSERT INTO DEPARTMENT (department_name) VALUES (?)', [name]);

  for (const d of DOCTORS)
    await db.run(
      'INSERT INTO DOCTOR (name, specialization, phone, department_id) VALUES (?,?,?,?)',
      d
    );

  for (const p of PATIENTS)
    await db.run(
      'INSERT INTO PATIENT (name, age, gender, phone, address) VALUES (?,?,?,?,?)',
      p
    );

  for (const v of VITALS)
    await db.run(
      'INSERT INTO VITALS (patient_id, heart_rate, blood_pressure, temperature) VALUES (?,?,?,?)',
      v
    );

  for (const a of APPOINTMENTS)
    await db.run(
      'INSERT INTO APPOINTMENT (appointment_date, status, patient_id, doctor_id) VALUES (?,?,?,?)',
      a
    );

  for (const pr of PRESCRIPTIONS)
    await db.run(
      'INSERT INTO PRESCRIPTION (appointment_id, medication_name, dosage, frequency, duration) VALUES (?,?,?,?,?)',
      pr
    );

  for (const det of DETAILS)
    await db.run(
      'INSERT INTO APPOINTMENT_DETAIL (detail_id, appointment_id, consultation_fee, remarks) VALUES (?,?,?,?)',
      det
    );

  for (const inv of INVENTORY)
    await db.run(
      'INSERT INTO INVENTORY (name, category, stock_quantity, unit_price, expiry_date) VALUES (?,?,?,?,?)',
      inv
    );

  for (const lab of LAB_REPORTS)
    await db.run(
      'INSERT INTO LAB_REPORT (patient_id, test_name, result, test_date, doctor_id) VALUES (?,?,?,?,?)',
      lab
    );

  for (const s of STAFF)
    await db.run(
      'INSERT INTO STAFF (name, role, phone, department_id) VALUES (?,?,?,?)',
      s
    );

  for (const w of WARDS)
    await db.run(
      'INSERT INTO WARD (ward_name, ward_type, total_beds, available_beds) VALUES (?,?,?,?)',
      w
    );

  for (const b of BED_ASSIGNMENTS)
    await db.run(
      'INSERT INTO BED_ASSIGNMENT (ward_id, bed_number, patient_id, admission_date, discharge_date) VALUES (?,?,?,?,?)',
      b
    );

  // Auth users (admin from env, plus demo doctor & viewer)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@hms.io';
  const adminPass = process.env.ADMIN_PASSWORD || 'password123';
  const users = [
    [adminEmail, 'Head of Operations', adminPass, 'Admin'],
    ['doctor@hms.io', 'Dr. James Wilson', 'password123', 'Doctor'],
    ['viewer@hms.io', 'Front Desk Staff', 'password123', 'Viewer'],
  ];
  for (const [email, fullName, pass, role] of users) {
    const hash = await bcrypt.hash(pass, 10);
    await db.run(
      'INSERT INTO APP_USER (email, full_name, password_hash, role) VALUES (?,?,?,?)',
      [email, fullName, hash, role]
    );
  }

  console.log('  ↳ seed data inserted (Hospital Management System)');
}

export async function initDb() {
  const db = await getDb();
  console.log(`▸ Initializing database (engine: ${DB_CLIENT})`);
  await ensureSchema(db);
  await seedIfEmpty(db);
  console.log('▸ Database ready.');
  return db;
}
