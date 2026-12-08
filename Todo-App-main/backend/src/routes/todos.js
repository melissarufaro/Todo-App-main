import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// Forwards async errors to the error handler
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Validates the :id param
const parseId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid todo id' });
  }
  req.todoId = id;
  next();
};

const validTitle = (t) =>
  typeof t === 'string' && t.trim().length > 0 && t.trim().length <= 255;

// GET /api/todos?completed=true|false
router.get('/', wrap(async (req, res) => {
  const { completed } = req.query;
  let sql = 'SELECT * FROM todos';
  const params = [];

  if (completed === 'true' || completed === 'false') {
    sql += ' WHERE is_completed = $1';
    params.push(completed === 'true');
  }
  sql += ' ORDER BY created_at DESC, id DESC';

  const { rows } = await pool.query(sql, params);
  res.status(200).json(rows);
}));

// GET /api/todos/:id
router.get('/:id', parseId, wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM todos WHERE id = $1', [req.todoId]);
  if (!rows.length) return res.status(404).json({ error: 'Todo not found' });
  res.status(200).json(rows[0]);
}));

// POST /api/todos
router.post('/', wrap(async (req, res) => {
  const { title, description } = req.body ?? {};
  if (!validTitle(title)) {
    return res.status(400).json({ error: 'Title is required (max 255 characters)' });
  }
  const desc = typeof description === 'string' && description.trim() ? description.trim() : null;

  const { rows } = await pool.query(
    'INSERT INTO todos (title, description) VALUES ($1, $2) RETURNING *',
    [title.trim(), desc]
  );
  res.status(201).json(rows[0]);
}));

// PATCH /api/todos/:id  (partial update)
router.patch('/:id', parseId, wrap(async (req, res) => {
  const body = req.body ?? {};
  const fields = [];
  const values = [];

  if ('title' in body) {
    if (!validTitle(body.title)) {
      return res.status(400).json({ error: 'Title must not be blank (max 255 characters)' });
    }
    values.push(body.title.trim());
    fields.push(`title = $${values.length}`);
  }
  if ('description' in body) {
    const d = typeof body.description === 'string' && body.description.trim()
      ? body.description.trim()
      : null;
    values.push(d);
    fields.push(`description = $${values.length}`);
  }
  if ('is_completed' in body) {
    if (typeof body.is_completed !== 'boolean') {
      return res.status(400).json({ error: 'is_completed must be a boolean' });
    }
    values.push(body.is_completed);
    fields.push(`is_completed = $${values.length}`);
  }

  if (!fields.length) {
    return res.status(400).json({ error: 'Provide title, description or is_completed' });
  }

  fields.push('updated_at = NOW()');
  values.push(req.todoId);

  const { rows } = await pool.query(
    `UPDATE todos SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values
  );
  if (!rows.length) return res.status(404).json({ error: 'Todo not found' });
  res.status(200).json(rows[0]);
}));

// DELETE /api/todos/:id
router.delete('/:id', parseId, wrap(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM todos WHERE id = $1', [req.todoId]);
  if (!rowCount) return res.status(404).json({ error: 'Todo not found' });
  res.status(204).send();
}));

export default router;