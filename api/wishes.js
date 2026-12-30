import crypto from "crypto";
import { neon } from "@neondatabase/serverless";

const ALLOWED_VIBES = ["Builder", "Dreamer", "Explorer", "Glow-Up", "Survivor", "Connector"];
const BAD_WORDS = ["idiot", "stupid", "hate", "spam", "scam"];

function containsBadWord(text) {
  const lower = text.toLowerCase();
  return BAD_WORDS.some((word) => new RegExp(`\\b${word}\\b`, "i").test(lower));
}

function getIpHash(req) {
  const rawIp =
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "unknown";
  return crypto.createHash("sha256").update(rawIp).digest("hex");
}

export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ error: "Database not configured yet" });
  }

  const sql = neon(process.env.DATABASE_URL);

  try {
    if (req.method === "GET") {
      const wishes = await sql`
        SELECT id, message, vibe, created_at
        FROM wishes
        ORDER BY created_at DESC
        LIMIT 40
      `;
      return res.status(200).json({ wishes });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const message = String(body.message || "").trim();
      const rawVibe = String(body.vibe || "Dreamer").trim();
      const vibe = ALLOWED_VIBES.includes(rawVibe) ? rawVibe : "Dreamer";

      if (message.length < 1 || message.length > 160) {
        return res.status(400).json({ error: "Wish must be between 1 and 160 characters." });
      }

      if (containsBadWord(message)) {
        return res.status(400).json({ error: "Please keep wishes kind and positive for 2027." });
      }

      const ipHash = getIpHash(req);

      // Basic rate limit: max 3 wishes per 10 minutes per hashed IP
      const recent = await sql`
        SELECT COUNT(*)::int AS count
        FROM wishes
        WHERE ip_hash = ${ipHash}
          AND created_at > NOW() - INTERVAL '10 minutes'
      `;
      if ((recent[0]?.count ?? 0) >= 3) {
        return res.status(429).json({ error: "Too many wishes right now — please wait a few minutes." });
      }

      const inserted = await sql`
        INSERT INTO wishes (message, vibe, ip_hash)
        VALUES (${message}, ${vibe}, ${ipHash})
        RETURNING id, message, vibe, created_at
      `;

      return res.status(201).json({ wish: inserted[0] });
    }

    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("wishes error:", err);
    return res.status(500).json({ error: "Could not load or save wishes" });
  }
}