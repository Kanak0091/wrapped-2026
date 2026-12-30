import { neon } from "@neondatabase/serverless" ;

export default async function handler(req, res) {
    if (!process.env.DATABASE_URL) {
        return res.status(503).json({error: "Database not configured yet"});
    }

    const sql = neon(process.env.DATABASE_URL);

    try {
        if (req.method === "GET") {
            const rows =  await sql`SELECT cards_created FROM stats WHERE id = 1`;
            const count = row[0]?.cards_created ?? 0;
            return res.status(200).json({ cardsCreated: count });
        }

        if (req.method === "POST") {
            const rows = await sql`
            UPDATE stats
            SET cards_created = cards_created + 1
            WHERE id = 1
            RETURNING cards_created
          `;
          const count = rows[0]?.cards_created ?? 0;
          return res.status(200).json({ cardsCreated: count });
        }

        res.setHeader("Allow", ["GET", "POST"]);
        return res.status(405).json({ error: "Method not allowed" });
    } catch (err) {
        console.error("stats error:", err);
        return res.status(500).json({ error: "Database error" });
    }
}