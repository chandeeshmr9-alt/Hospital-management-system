import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { ok, created, asyncHandler } from '../utils/http.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

const vitalsSchema = z.object({
  patient_id: z.coerce.number().int(),
  heart_rate: z.coerce.number().int().min(30).max(250).optional(),
  blood_pressure: z.string().trim().max(20).optional(),
  temperature: z.coerce.number().min(30).max(45).optional(),
});

router.get(
  '/patient/:patientId',
  asyncHandler(async (req, res) => {
    const rows = await db.all(
      'SELECT * FROM VITALS WHERE patient_id = ? ORDER BY recorded_at DESC',
      [req.params.patientId]
    );
    ok(res, rows);
  })
);

router.post(
  '/',
  requireRole(['Admin', 'Doctor']),
  validate(vitalsSchema),
  asyncHandler(async (req, res) => {
    const { patient_id, heart_rate, blood_pressure, temperature } = req.body;
    const { insertId } = await db.run(
      'INSERT INTO VITALS (patient_id, heart_rate, blood_pressure, temperature) VALUES (?,?,?,?)',
      [patient_id, heart_rate || null, blood_pressure || null, temperature || null]
    );
    const row = await db.get('SELECT * FROM VITALS WHERE vitals_id = ?', [insertId]);
    created(res, row);
  })
);

export default router;
