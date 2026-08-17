const express = require("express");
const pool = require("../config/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/profile", requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, role, phone, student_id, faculty_id, date_of_birth,
              batch, department, status, approval_status, created_at
       FROM users WHERE id = ?`,
      [req.user.id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load profile" });
  }
});

router.put("/profile", requireAuth, async (req, res) => {
  try {
    const { name, phone, batch, department } = req.body;

    await pool.query(
      `UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone),
       batch = COALESCE(?, batch), department = COALESCE(?, department) WHERE id = ?`,
      [name, phone, batch, department, req.user.id],
    );

    res.json({ message: "Profile updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update profile" });
  }
});

module.exports = router;
