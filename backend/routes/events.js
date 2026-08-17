const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, description, date, time, venue, audience, highlight, prize_amount
       FROM events WHERE audience = 'public' ORDER BY date ASC, time ASC`,
    );
    res.json({ events: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load events" });
  }
});

router.get("/my", requireAuth, async (req, res) => {
  try {
    const [userRows] = await pool.query(
      "SELECT role, approval_status, status FROM users WHERE id = ?",
      [req.user.id],
    );
    if (userRows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    const user = userRows[0];

    if (user.approval_status !== "approved" || user.status !== "paid") {
      return res.status(403).json({
        error:
          "Complete your registration approval and payment to see your event list",
      });
    }

    const [rows] = await pool.query(
      `SELECT e.*, ep.status AS participation_status
       FROM events e
       LEFT JOIN event_participants ep ON ep.event_id = e.id AND ep.user_id = ?
       WHERE e.audience = 'public' OR e.audience = ?
       ORDER BY e.date ASC, e.time ASC`,
      [req.user.id, user.role],
    );

    res.json({ events: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load your events" });
  }
});

router.put("/:id/participation", requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["joined", "cancelled"].includes(status)) {
      return res
        .status(400)
        .json({ error: "status must be 'joined' or 'cancelled'" });
    }

    const [userRows] = await pool.query(
      "SELECT role, approval_status, status FROM users WHERE id = ?",
      [req.user.id],
    );
    if (userRows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    const user = userRows[0];
    if (user.approval_status !== "approved" || user.status !== "paid") {
      return res.status(403).json({
        error:
          "Complete your registration approval and payment before joining events",
      });
    }

    const [eventRows] = await pool.query(
      "SELECT date, audience FROM events WHERE id = ?",
      [req.params.id],
    );
    if (eventRows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    const event = eventRows[0];
    if (event.audience !== "public" && event.audience !== user.role) {
      return res
        .status(403)
        .json({ error: "This event is not available for your role" });
    }

    const eventDate = new Date(event.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (eventDate <= today) {
      return res.status(403).json({
        error:
          "This event has already started or passed — participation is locked",
      });
    }

    await pool.query(
      `INSERT INTO event_participants (user_id, event_id, status)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status)`,
      [req.user.id, req.params.id, status],
    );

    res.json({
      message:
        status === "joined"
          ? "You are registered for this event"
          : "Participation cancelled",
      status,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update participation" });
  }
});

//  admin only
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      time,
      venue,
      audience,
      highlight,
      prize_amount,
    } = req.body;

    if (!title || !date || !time) {
      return res
        .status(400)
        .json({ error: "title, date and time are required" });
    }

    const validAudiences = [
      "public",
      "alumni",
      "student",
      "faculty",
      "ex_faculty",
    ];
    const finalAudience =
      audience && validAudiences.includes(audience) ? audience : "public";

    const [result] = await pool.query(
      `INSERT INTO events (title, description, date, time, venue, audience, highlight, prize_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || null,
        date,
        time,
        venue || null,
        finalAudience,
        highlight || null,
        prize_amount || null,
      ],
    );

    res
      .status(201)
      .json({ message: "Event created", eventId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create event" });
  }
});

// admin only
router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      time,
      venue,
      audience,
      highlight,
      prize_amount,
    } = req.body;
    const validAudiences = [
      "public",
      "alumni",
      "student",
      "faculty",
      "ex_faculty",
    ];

    if (audience !== undefined && !validAudiences.includes(audience)) {
      return res.status(400).json({ error: "Invalid event audience" });
    }

    const [result] = await pool.query(
      `UPDATE events SET title = COALESCE(?, title), description = COALESCE(?, description),
       date = COALESCE(?, date), time = COALESCE(?, time), venue = COALESCE(?, venue),
       audience = COALESCE(?, audience), highlight = COALESCE(?, highlight),
       prize_amount = COALESCE(?, prize_amount) WHERE id = ?`,
      [
        title,
        description,
        date,
        time,
        venue,
        audience,
        highlight,
        prize_amount,
        req.params.id,
      ],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.json({ message: "Event updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update event" });
  }
});

// admin only
router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM events WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.json({ message: "Event deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete event" });
  }
});

module.exports = router;
