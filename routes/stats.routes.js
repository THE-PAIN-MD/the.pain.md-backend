import { Router } from "express";
import { query } from "../database/pool.js";

const router = Router();

/*
 * GET /api/v1/stats
 *
 * Public statistics only.
 * No phone numbers, session IDs or owner tokens.
 */

router.get("/", async (_req, res, next) => {
  try {
    const result = await query(`
      SELECT
        COALESCE(
          (
            SELECT total_sessions_created
            FROM platform_stats
            WHERE id = 1
          ),
          0
        ) AS total_sessions_created,

        (
          SELECT COUNT(*)
          FROM bot_sessions
          WHERE status = 'connected'
        ) AS active_sessions
    `);

    const row = result.rows[0];

    res.setHeader("Cache-Control", "no-store");

    return res.status(200).json({
      totalSessionsCreated: Number(
        row.total_sessions_created
      ),

      activeSessions: Number(
        row.active_sessions
      )
    });
  } catch (error) {
    next(error);
  }
});

export default router;
