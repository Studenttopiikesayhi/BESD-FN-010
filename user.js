const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

module.exports = (db) => {
    // GET ข้อมูลทั้งหมด
    router.get('/', (req, res) => {
        const sql = 'SELECT userEmail, userFirstName, userLastName, userTel, dateOfBirth FROM user';
        db.query(sql, (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.status(200).json(results);
        });
    });

    // POST สร้างผู้ใช้ใหม่
    router.post('/signup', async (req, res) => {
        const { userEmail, userPassword, userFirstName, userLastName, userTel, dateOfBirth } = req.body;

        if (!userEmail || !userPassword || !userFirstName || !userLastName || !userTel || !dateOfBirth) {
            return res.status(400).json({ message: "ข้อมูลขาดหายไป กรุณากรอกให้ครบถ้วน" });
        }

        try {
            const checkEmailSql = 'SELECT userEmail FROM user WHERE userEmail = ?';
            db.query(checkEmailSql, [userEmail], async (err, results) => {
                if (err) return res.status(500).json({ error: err.message });

                if (results.length > 0) {
                    return res.status(409).json({ message: "Email นี้มีอยู่ในระบบแล้ว" });
                }

                const saltRounds = 10;
                const hashedPassword = await bcrypt.hash(userPassword, saltRounds);

                const insertSql = 'INSERT INTO user (userEmail, userPassword, userFirstName, userLastName, userTel, dateOfBirth) VALUES (?, ?, ?, ?, ?, ?)';
                db.query(insertSql, [userEmail, hashedPassword, userFirstName, userLastName, userTel, dateOfBirth], (insertErr, result) => {
                    if (insertErr) return res.status(500).json({ error: insertErr.message });
                    res.status(201).json({ message: "Created" });
                });
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};