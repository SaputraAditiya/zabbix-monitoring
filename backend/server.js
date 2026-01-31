const express = require('express');
const app = express();
const fs = require('fs');
const path = require('path');
const countFile = path.join(__dirname, 'form_count.txt');
const PORT = process.env.PORT || 3000;
require('dotenv').config();
const { Pool } = require('pg');
const formCountFile = path.join(__dirname, "form_count.txt");


const pool = new Pool({
    host: process.env.DB_HOST || 'db',
    port: process.env.DB_PORT || '5432',
    user: process.env.DB_USER || 'attendance_user',
    password: process.env.DB_PASSWORD || 'attendance_pass',
    database: process.env.DB_NAME || 'attendance_db',
});

app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.get('/ping', (req, res) => {
    res.send('pong');
});

// get user
app.get('/users', async (req, res) =>{
    try{
        const { rows } = await pool.query(
            `SELECT id, name, email, created_at FROM users ORDER BY id`
        );
        res.json(rows);
    } catch(err){
        console.error(err);
        res.status(500).json({message: 'DB Error'});
    }
});

// get user by id
app.get('/users/:id', async(req, res) => {
    try{
        const { rows } = await pool.query(
            `SELECT id, name, email, created_at FROM users WHERE id=$1`, [req.params.id]
        );
        if (rows.length === 0) return res.status(404).json({message: 'User not found'});
        res.json(rows[0]);
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'DB Error'});
    }
});

// create
app.post('/users', async (req, res) => {
    const { name, email } = req.body;
    if ( !name || !email ) return res.status(400).json({message:'name and email required'});

    try{
        const { rows } = await pool.query(
            `INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email, created_at`, [name, email]
        );
        res.status(201).json({message:rows[0]});
    }
    catch(err){
        console.error(err);
        if(err.code === '23505'){
            res.status(400).json({message:'email already exist'});
        }else{
            res.status(500).json({message:'DB error'});
        }
    }
});

// UPDATE user
app.put('/users/:id', async (req, res) => {
  const { name, email } = req.body;

  try {
    const { rows } = await pool.query(
      'UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email) WHERE id=$3 RETURNING id, name, email, created_at',
      [name, email, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// DELETE user
app.delete('/users/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// -------------------- ATTENDANCE -------------------- //

// GET all attendance
app.get('/attendance', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.id, a.user_id, u.name AS user_name, a.status, a.date, a.created_at
       FROM attendance a
       JOIN users u ON a.user_id = u.id
       ORDER BY a.id`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// GET attendance by id
app.get('/attendance/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.id, a.user_id, u.name AS user_name, a.status, a.date, a.created_at
       FROM attendance a
       JOIN users u ON a.user_id = u.id
       WHERE a.id=$1`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Attendance not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// CREATE attendance
app.post('/attendance', async (req, res) => {
  const { user_id, status, date } = req.body;
  if (!user_id || !status || !date) return res.status(400).json({ message: 'user_id, status, date required' });

  try {
    const { rows } = await pool.query(
      'INSERT INTO attendance (user_id, status, date) VALUES ($1, $2, $3) RETURNING id, user_id, status, date, created_at',
      [user_id, status, date]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// UPDATE attendance
app.put('/attendance/:id', async (req, res) => {
  const { status, date } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE attendance SET status = COALESCE($1, status), date = COALESCE($2, date) WHERE id=$3 RETURNING id, user_id, status, date, created_at',
      [status, date, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Attendance not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// DELETE attendance
app.delete('/attendance/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM attendance WHERE id=$1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ message: 'Attendance not found' });
    res.json({ message: 'Attendance deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// -------------------- FORM SUBMISSION -------------------- //

app.post('/form-submit', async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ message: 'name and email required' });

  try {
    // Insert ke tabel users (skip kalau email sudah ada)
    await pool.query(
      `INSERT INTO users (name, email) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING`,
      [name, email]
    );

    // Update counter file
    let count = 0;
    if (fs.existsSync(countFile)) {
      count = parseInt(fs.readFileSync(countFile, 'utf8')) || 0;
    }
    count++;
    fs.writeFileSync(countFile, String(count));

    console.log(`Form submitted #${count}:`, { name, email });

    res.status(201).json({ message: 'Form submitted', total_submissions: count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB error' });
  }
});

// -------------------- METRICS (untuk Zabbix) -------------------- //

app.get('/metrics', (req, res) => {
  let count = 0;
  try {
    if (fs.existsSync(countFile)) {
      count = parseInt(fs.readFileSync(countFile, 'utf8')) || 0;
    }
  } catch (err) {
    console.error("Error reading form_count.txt:", err);
  }
  res.type('text/plain').send(`form_submits ${count}`);
});

// -------------------- START SERVER -------------------- //
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});