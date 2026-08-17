const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const [[{ totalUsers }]] = await pool.query(
      `SELECT COUNT(*) AS totalUsers FROM users WHERE role != 'admin'`,
    );
    const [[{ paidUsers }]] = await pool.query(
      `SELECT COUNT(*) AS paidUsers FROM users WHERE status = 'paid' AND role != 'admin'`,
    );
    const [[{ pendingUsers }]] = await pool.query(
      `SELECT COUNT(*) AS pendingUsers FROM users WHERE status = 'pending' AND role != 'admin'`,
    );
    const [[{ totalEvents }]] = await pool.query(
      "SELECT COUNT(*) AS totalEvents FROM events",
    );
    const [[{ pendingPayments }]] = await pool.query(
      `SELECT COUNT(*) AS pendingPayments FROM payments WHERE status = 'pending'`,
    );
    const [[{ pendingApprovals }]] = await pool.query(
      `SELECT COUNT(*) AS pendingApprovals FROM users WHERE approval_status = 'pending' AND role != 'admin'`,
    );

    res.json({
      totalUsers,
      paidUsers,
      pendingUsers,
      totalEvents,
      pendingPayments,
      pendingApprovals,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load admin stats" });
  }
});

// - list all users
router.get("/users", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, role, phone, student_id, faculty_id, date_of_birth,
              batch, department, status, approval_status, created_at
       FROM users WHERE role != 'admin' ORDER BY created_at DESC`,
    );
    res.json({ users: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load users" });
  }
});

// list registrations awaiting identity review
router.get("/approvals", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, role, phone, student_id, faculty_id, date_of_birth,
              batch, department, created_at
       FROM users
       WHERE approval_status = 'pending' AND role != 'admin'
       ORDER BY created_at ASC`,
    );
    res.json({ pending: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load pending approvals" });
  }
});

// - approve a registration after reviewing their ID/DOB
router.put("/users/:id/approve", async (req, res) => {
  try {
    const [result] = await pool.query(
      `UPDATE users
       SET approval_status = 'approved'
       WHERE id = ? AND role != 'admin'`,
      [req.params.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Registration not found" });
    }

    res.json({ message: "Registration approved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not approve registration" });
  }
});

//  - reject a registration (e.g. ID/DOB looks invalid)
router.put("/users/:id/reject", async (req, res) => {
  try {
    const [result] = await pool.query(
      `UPDATE users
       SET approval_status = 'rejected'
       WHERE id = ? AND role != 'admin' AND status != 'paid' AND approval_status = 'pending'`,
      [req.params.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Pending registration not found" });
    }

    res.json({ message: "Registration rejected" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not reject registration" });
  }
});

// - list all payments (with pending cash ones first)
router.get("/payments", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, u.name, u.email FROM payments p
       JOIN users u ON u.id = p.user_id
       ORDER BY FIELD(p.status, 'pending', 'verified', 'rejected'), p.created_at DESC`,
    );
    res.json({ payments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load payments" });
  }
});

// DELETE /api/admin/users/:id - manually remove an unpaid user
router.delete("/users/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      `DELETE FROM users WHERE id = ? AND role != 'admin' AND status != 'paid'`,
      [req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Unpaid non-admin user not found" });
    }
    res.json({ message: "User removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not remove user" });
  }
});

module.exports = router;
