const cron = require("node-cron");
const pool = require("../config/db");

/*Runs once a day at midnight: deletes users who registered more than
3 days ago and never completed payment. */
function startAutoDeleteJob() {
  cron.schedule("0 0 * * *", async () => {
    try {
      const [result] = await pool.query(
        `DELETE FROM users
         WHERE status = 'pending'
         AND role != 'admin'
         AND created_at < (NOW() - INTERVAL 3 DAY)`,
      );

      if (result.affectedRows > 0) {
        console.log(
          `[auto-delete] Removed ${result.affectedRows} unpaid user(s)`,
        );
      }
    } catch (err) {
      console.error("[auto-delete] Job failed:", err);
    }
  });

  console.log("Auto-delete cron job scheduled (daily at midnight)");
}

module.exports = { startAutoDeleteJob };
