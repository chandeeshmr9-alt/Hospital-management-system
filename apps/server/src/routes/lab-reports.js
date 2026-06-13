import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { ok, created, notFound, asyncHandler, paginate } from '../utils/http.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

const labSchema = z.object({
  patient_id: z.number().int(),
  test_name: z.string().trim().min(2),
  result: z.string().trim().optional(),
  test_date: z.string().optional(),
  doctor_id: z.number().int(),
});

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query);
  const rows = await db.all(`
    SELECT l.*, p.name as patient_name, d.name as doctor_name
    FROM LAB_REPORT l
    JOIN PATIENT p ON l.patient_id = p.patient_id
    JOIN DOCTOR d ON l.doctor_id = d.doctor_id
    ORDER BY l.test_date DESC
    LIMIT ? OFFSET ?
  `, [limit, offset]);
  const total = await db.get('SELECT COUNT(*) AS c FROM LAB_REPORT');
  ok(res, rows, { total: Number(total.c), page, limit });
}));

router.post('/', requireRole('Doctor'), validate(labSchema), asyncHandler(async (req, res) => {
  const { patient_id, test_name, result, test_date, doctor_id } = req.body;
  const { insertId } = await db.run(
    'INSERT INTO LAB_REPORT (patient_id, test_name, result, test_date, doctor_id) VALUES (?,?,?,?,?)',
    [patient_id, test_name, result, test_date || new Date().toISOString().split('T')[0], doctor_id]
  );
  const row = await db.get('SELECT * FROM LAB_REPORT WHERE report_id = ?', [insertId]);
  created(res, row);
}));

export default router;
