const express = require("express");
const pool = require("../config/db");

const router = express.Router();

//public homepage statistics. Only aggregate counts are exposed.
router.get("/", async (req, res) => {
  try {
    const [[events]] = await pool.query(
      "SELECT COUNT(*) AS totalEvents FROM events",
    );
    const [[users]] = await pool.query(
      "SELECT COUNT(*) AS registeredUsers FROM users WHERE role != 'admin'",
    );
    const [[payments]] = await pool.query(
      "SELECT COUNT(*) AS confirmedPayments FROM payments WHERE status = 'verified'",
    );

    res.json({
      totalEvents: Number(events.totalEvents),
      registeredUsers: Number(users.registeredUsers),
      confirmedPayments: Number(payments.confirmedPayments),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load statistics" });
  }
});

module.exports = router;
