const express = require("express");
const path = require("path");
const pool = require("../config/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/my", requireAuth, async (req, res) => {
  await sendPass(req.user.id, req, res);
});

router.get("/:userId", requireAuth, async (req, res) => {
  if (req.user.role !== "admin" && String(req.user.id) !== req.params.userId) {
    return res
      .status(403)
      .json({ error: "You can only access your own event pass" });
  }
  await sendPass(req.params.userId, req, res);
});

async function sendPass(userId, req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT pdf_path FROM event_passes WHERE user_id = ?",
      [userId],
    );

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ error: "No event pass found for this user yet" });
    }

    const filePath = path.resolve(rows[0].pdf_path);
    const passesDir = path.resolve(path.join(__dirname, "..", "passes"));

    const relativePath = path.relative(passesDir, filePath);
    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      return res.status(400).json({ error: "Invalid pass file reference" });
    }

    res.download(filePath, "DIU25-Event-Pass.pdf", (err) => {
      if (err && !res.headersSent) {
        res
          .status(404)
          .json({ error: "Pass file could not be found on the server" });
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not retrieve event pass" });
  }
}

module.exports = router;
