require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST || "db",
    port: process.env.DB_PORT || '5432',
    user: process.env.DB_USER || 'attendance_user',
    password: process.env.DB_PASSWORD || 'attendance_pass',
    database: process.env.DB_NAME || 'attendance_db'
});

async function init() {
    const client = await pool.connect();
    try{
        await client.query(
            `CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                created_at TIMESTAMP DEFAULT now()
            );`
        );

        await client.query(
            `CREATE TABLE IF NOT EXISTS attendance (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                status VARCHAR(20) NOT NULL, -- e.g. present, absent
                date DATE NOT NULL,
                created_at TIMESTAMP DEFAULT now()
            );`
        );
        console.log('✅ DB initialized');
    }
    catch(err){
        console.error('DB init error', err);
    }
    finally {
        client.release();
        await pool.end();
    }
}

init();

function tampilkanPesan (callback) {
    const prompt = prompt("Masukan nama :");
    callback(nama);
};

tampilkanPesan( (nama) => {
    alert(`Halo ${nama}`);
});