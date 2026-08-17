const express = require("express");
const crypto = require("crypto");
const pool = require("../config/db");
const { requireAuth, requireRole } = require("../middleware/auth");
const { generateEventPass } = require("../utils/pdfGenerator");

const router = express.Router();

router.post("/", requireAuth, async (req, res) => {
  try {
    const { method, transaction_id } = req.body;
    const cleanTransactionId =
      typeof transaction_id === "string" ? transaction_id.trim() : "";
    const validMethods = ["bkash", "nagad", "rocket", "cash"];

    if (!method || !validMethods.includes(method)) {
      return res.status(400).json({ error: "Invalid payment method" });
    }

    //registrations must be admin-approved before any money

    const [userRows] = await pool.query(
      "SELECT role, approval_status, status FROM users WHERE id = ?",
      [req.user.id],
    );
    if (userRows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    if (userRows[0].approval_status !== "approved") {
      return res.status(403).json({
        error:
          "Your registration is still pending admin approval. You will be able to pay once it is approved.",
      });
    }

    if (userRows[0].status === "paid") {
      return res
        .status(400)
        .json({ error: "Your payment has already been verified." });
    }

    const [pendingPayments] = await pool.query(
      "SELECT id FROM payments WHERE user_id = ? AND status = 'pending' LIMIT 1",
      [req.user.id],
    );

    if (pendingPayments.length > 0) {
      return res.status(409).json({
        error: "You already have a payment waiting for admin verification.",
      });
    }

    // transaction ID required for all methods except cash
    if (method !== "cash" && !cleanTransactionId) {
      return res.status(400).json({ error: "Transaction ID required" });
    }

    if (cleanTransactionId.length > 100) {
      return res.status(400).json({ error: "Transaction ID is too long" });
    }

    if (method !== "cash") {
      const [duplicate] = await pool.query(
        "SELECT id FROM payments WHERE transaction_id = ? LIMIT 1",
        [cleanTransactionId],
      );
      if (duplicate.length > 0) {
        return res
          .status(409)
          .json({ error: "This transaction ID has already been submitted" });
      }
    }

    const [feeRows] = await pool.query(
      "SELECT amount FROM fee_structure WHERE role = ?",
      [userRows[0].role],
    );

    if (feeRows.length === 0) {
      return res
        .status(400)
        .json({ error: "No fee is configured for your role" });
    }

    const amount = Number(feeRows[0].amount);

    const [result] = await pool.query(
      `INSERT INTO payments (user_id, method, transaction_id, amount, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [
        req.user.id,
        method,
        method === "cash" ? null : cleanTransactionId,
        amount,
      ],
    );

    res.status(201).json({
      message:
        "Payment submitted. An admin will verify your transaction shortly — your events will unlock once approved.",
      paymentId: result.insertId,
      status: "pending",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Payment could not be processed" });
  }
});

//view own payment history
router.get("/my", requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id],
    );
    res.json({ payments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load payment history" });
  }
});

//  admin verifies any pending payment (bKash, Nagad, Rocket, or Cash)
router.put(
  "/:id/verify",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const [rows] = await pool.query("SELECT * FROM payments WHERE id = ?", [
        id,
      ]);
      if (rows.length === 0) {
        return res.status(404).json({ error: "Payment not found" });
      }

      const payment = rows[0];

      if (payment.status !== "pending") {
        return res
          .status(400)
          .json({ error: "This payment has already been processed" });
      }

      const [userRows] = await pool.query(
        "SELECT approval_status FROM users WHERE id = ?",
        [payment.user_id],
      );

      if (userRows.length === 0) {
        return res
          .status(404)
          .json({ error: "Payment owner no longer exists" });
      }

      if (userRows[0].approval_status !== "approved") {
        return res
          .status(400)
          .json({ error: "User registration is not approved" });
      }

      await pool.query(
        `UPDATE payments SET status = 'verified', verified_by = ? WHERE id = ? AND status = 'pending'`,
        [req.user.id, id],
      );
      await pool.query(`UPDATE users SET status = 'paid' WHERE id = ?`, [
        payment.user_id,
      ]);
      await issuePassIfNeeded(payment.user_id);

      res.json({ message: "Payment verified and pass issued" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Could not verify payment" });
    }
  },
);

// admin rejects a pending payment so the user can resubmit
router.put(
  "/:id/reject",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const [result] = await pool.query(
        `UPDATE payments
       SET status = 'rejected'
       WHERE id = ? AND status = 'pending'`,
        [id],
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Pending payment not found" });
      }

      res.json({ message: "Payment rejected" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Could not reject payment" });
    }
  },
);

// issue an event pass PDF if the user doesn't already have one
async function issuePassIfNeeded(userId) {
  const [existing] = await pool.query(
    "SELECT id FROM event_passes WHERE user_id = ?",
    [userId],
  );
  if (existing.length > 0) return;

  const [userRows] = await pool.query(
    "SELECT name, role FROM users WHERE id = ?",
    [userId],
  );
  if (userRows.length === 0) return;

  const uniqueCode = crypto.randomBytes(6).toString("hex").toUpperCase();
  const pdfPath = await generateEventPass({
    userId,
    name: userRows[0].name,
    role: userRows[0].role,
    uniqueCode,
  });

  await pool.query(
    "INSERT INTO event_passes (user_id, unique_code, pdf_path) VALUES (?, ?, ?)",
    [userId, uniqueCode, pdfPath],
  );
}

module.exports = router;
