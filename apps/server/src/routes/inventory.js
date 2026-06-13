import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { ok, created, notFound, asyncHandler, paginate } from '../utils/http.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

const invSchema = z.object({
  name: z.string().trim().min(2),
  category: z.string().trim().min(2),
  stock_quantity: z.number().int().min(0),
  unit_price: z.number().min(0),
  expiry_date: z.string().optional(),
});

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query);
  const rows = await db.all('SELECT * FROM INVENTORY ORDER BY name LIMIT ? OFFSET ?', [limit, offset]);
  const total = await db.get('SELECT COUNT(*) AS c FROM INVENTORY');
  ok(res, rows, { total: Number(total.c), page, limit });
}));

router.post('/', requireRole('Admin'), validate(invSchema), asyncHandler(async (req, res) => {
  const { name, category, stock_quantity, unit_price, expiry_date } = req.body;
  const { insertId } = await db.run(
    'INSERT INTO INVENTORY (name, category, stock_quantity, unit_price, expiry_date) VALUES (?,?,?,?,?)',
    [name, category, stock_quantity, unit_price, expiry_date]
  );
  const row = await db.get('SELECT * FROM INVENTORY WHERE item_id = ?', [insertId]);
  created(res, row);
}));

router.delete('/:id', requireRole('Admin'), asyncHandler(async (req, res) => {
  const { changes } = await db.run('DELETE FROM INVENTORY WHERE item_id = ?', [req.params.id]);
  if (!changes) throw notFound('Inventory Item');
  ok(res, { deleted: true });
}));

export default router;
