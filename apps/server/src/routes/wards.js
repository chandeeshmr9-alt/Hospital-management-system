import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { ok, created, notFound, asyncHandler, paginate } from '../utils/http.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const rows = await db.all('SELECT * FROM WARD ORDER BY ward_name');
  ok(res, rows);
}));

router.get('/assignments', asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query);
  const rows = await db.all(`
    SELECT b.*, w.ward_name, p.name as patient_name
    FROM BED_ASSIGNMENT b
    JOIN WARD w ON b.ward_id = w.ward_id
    JOIN PATIENT p ON b.patient_id = p.patient_id
    ORDER BY b.admission_date DESC
    LIMIT ? OFFSET ?
  `, [limit, offset]);
  const total = await db.get('SELECT COUNT(*) AS c FROM BED_ASSIGNMENT');
  ok(res, rows, { total: Number(total.c), page, limit });
}));

export default router;
