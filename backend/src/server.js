const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json({ limit: '1mb' }));

const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const fields = ['first_name','last_name','email','phone','department','job_title','employment_status','salary','hire_date'];
function validate(body, partial = false) {
  const required = ['first_name','last_name','email','department','job_title','salary','hire_date'];
  if (!partial) {
    for (const key of required) if (body[key] === undefined || String(body[key]).trim() === '') return `${key} is required`;
  }
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return 'A valid email is required';
  if (body.salary !== undefined && (!Number.isFinite(Number(body.salary)) || Number(body.salary) < 0)) return 'Salary must be a non-negative number';
  if (body.employment_status && !['Active','On Leave','Terminated'].includes(body.employment_status)) return 'Invalid employment status';
  return null;
}

app.get('/api/health', asyncHandler(async (_req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'ok', service: 'employee-management-api', database: 'connected' });
}));

app.get('/api/employees', asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim();
  const department = String(req.query.department || '').trim();
  const status = String(req.query.status || '').trim();
  const clauses = [], values = [];
  if (search) {
    clauses.push('(first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR job_title LIKE ?)');
    values.push(...Array(4).fill(`%${search}%`));
  }
  if (department) { clauses.push('department = ?'); values.push(department); }
  if (status) { clauses.push('employment_status = ?'); values.push(status); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const [rows] = await db.query(`SELECT * FROM employees ${where} ORDER BY created_at DESC`, values);
  res.json(rows);
}));

app.get('/api/employees/:id', asyncHandler(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM employees WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Employee not found' });
  res.json(rows[0]);
}));

app.post('/api/employees', asyncHandler(async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const data = Object.fromEntries(fields.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]));
  const [result] = await db.query(`INSERT INTO employees (${Object.keys(data).join(',')}) VALUES (${Object.keys(data).map(() => '?').join(',')})`, Object.values(data));
  const [rows] = await db.query('SELECT * FROM employees WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
}));

app.put('/api/employees/:id', asyncHandler(async (req, res) => {
  const error = validate(req.body, true);
  if (error) return res.status(400).json({ error });
  const data = Object.fromEntries(fields.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]));
  if (!Object.keys(data).length) return res.status(400).json({ error: 'No fields supplied' });
  const [result] = await db.query(`UPDATE employees SET ${Object.keys(data).map(k => `${k} = ?`).join(', ')} WHERE id = ?`, [...Object.values(data), req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Employee not found' });
  const [rows] = await db.query('SELECT * FROM employees WHERE id = ?', [req.params.id]);
  res.json(rows[0]);
}));

app.delete('/api/employees/:id', asyncHandler(async (req, res) => {
  const [result] = await db.query('DELETE FROM employees WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Employee not found' });
  res.json({ message: 'Employee deleted' });
}));

app.get('/api/meta/departments', asyncHandler(async (_req, res) => {
  const [rows] = await db.query('SELECT DISTINCT department FROM employees ORDER BY department');
  res.json(rows.map(r => r.department));
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'An employee with this email already exists' });
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => console.log(`API listening on port ${PORT}`));
