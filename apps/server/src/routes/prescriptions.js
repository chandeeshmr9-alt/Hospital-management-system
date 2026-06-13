import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { ok, created, asyncHandler } from '../utils/http.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

const prescriptionSchema = z.object({
  appointment_id: z.coerce.number().int(),
  medication_name: z.string().trim().min(2).max(200),
  dosage: z.string().trim().min(1).max(100),
  frequency: z.string().trim().min(1).max(100),
  duration: z.string().trim().max(100).optional(),
});

router.get(
  '/appointment/:appointmentId',
  asyncHandler(async (req, res) => {
    const rows = await db.all(
      'SELECT * FROM PRESCRIPTION WHERE appointment_id = ?',
      [req.params.appointmentId]
    );
    ok(res, rows);
  })
);

router.post(
  '/',
  requireRole(['Admin', 'Doctor']),
  validate(prescriptionSchema),
  asyncHandler(async (req, res) => {
    const { appointment_id, medication_name, dosage, frequency, duration } = req.body;
    const { insertId } = await db.run(
      'INSERT INTO PRESCRIPTION (appointment_id, medication_name, dosage, frequency, duration) VALUES (?,?,?,?,?)',
      [appointment_id, medication_name, dosage, frequency, duration || null]
    );
    const row = await db.get('SELECT * FROM PRESCRIPTION WHERE prescription_id = ?', [insertId]);
    created(res, row);
  })
);

export default router;
