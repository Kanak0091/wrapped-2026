import crypto from "crypto";
import { neon } from "@neondatabase/serverless";

function safeCompare(a, b) {
  const bufA = Buffer.from(String(a || ""));
  const bufB = Buffer.from(String(b || ""));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    res.setHeader("Allow", ["DELETE"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.DATABASE_URL || !process.env.ADMIN_KEY) {
    return res.status(503).json({ error: "Server not configured" });
  }

  const providedKey = req.headers["x-admin-key"];
  if (!safeCompare(providedKey, process.env.ADMIN_KEY)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const id = Number(req.query.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid wish id" });
  }

  const sql = neon(process.env.DATABASE_URL);

  try {
    const deleted = await sql`
      DELETE FROM wishes
      WHERE id = ${id}
      RETURNING id
    `;
    if (deleted.length === 0) {
      return res.status(404).json({ error: "Wish not found" });
    }
    return res.status(200).json({ deletedId: deleted[0].id });
  } catch (err) {
    console.error("delete wish error:", err);
    return res.status(500).json({ error: "Could not delete wish" });
  }
}