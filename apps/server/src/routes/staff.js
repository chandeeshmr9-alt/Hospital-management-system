import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { ok, created, notFound, asyncHandler, paginate } from '../utils/http.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

const staffSchema = z.object({
  name: z.string().trim().min(2),
  role: z.enum(['Nurse','Technician','Receptionist','Admin','Other']),
  phone: z.string().optional(),
  department_id: z.number().int().optional(),
});

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query);
  const rows = await db.all(`
    SELECT s.*, d.department_name
    FROM STAFF s
    LEFT JOIN DEPARTMENT d ON s.department_id = d.department_id
    ORDER BY s.name
    LIMIT ? OFFSET ?
  `, [limit, offset]);
  const total = await db.get('SELECT COUNT(*) AS c FROM STAFF');
  ok(res, rows, { total: Number(total.c), page, limit });
}));

router.post('/', requireRole('Admin'), validate(staffSchema), asyncHandler(async (req, res) => {
  const { name, role, phone, department_id } = req.body;
  const { insertId } = await db.run(
    'INSERT INTO STAFF (name, role, phone, department_id) VALUES (?,?,?,?)',
    [name, role, phone, department_id]
  );
  const row = await db.get('SELECT * FROM STAFF WHERE staff_id = ?', [insertId]);
  created(res, row);
}));

export default router;
