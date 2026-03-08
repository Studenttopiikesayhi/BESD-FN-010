const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) throw err;
    console.log('✅ เชื่อมต่อฐานข้อมูล MySQL สำเร็จ!');
});

const userRoutes = require('./user')(db);
app.use('/users', userRoutes);

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
    console.log(`🚀 เซิร์ฟเวอร์รันอยู่ที่ http://localhost:${PORT}`);
});

module.exports = server;