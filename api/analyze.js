const VALID_THEMES = ["Marigold", "Vivid Night", "Lotus", "Monsoon", "Firework", "Neon"];

function fallbackAnalyze(input) {
  const { name = "Friend", destination = "Mountains", pace = "Steady Climb", fuel = "Freedom" } = input;

  const map = {
    Mountains: {
      archetype: "The Horizon Seeker",
      icon: "🏔️",
      theme: "Monsoon",
      vibe: "You outgrew the noise and claimed the high ground.",
      prediction: "One bold step back sparks your biggest leap forward.",
      mantra: "Clear mind. High ground.",
      stats: { momentum: 86, luck: 89, energy: 92 },
    },
    Beach: {
      archetype: "The Tide Shifter",
      icon: "🌊",
      theme: "Marigold",
      vibe: "Stopped forcing outcomes and started flowing with timing.",
      prediction: "A spontaneous mid-year invite flips your routine.",
      mantra: "Stay fluid. Shine bright.",
      stats: { momentum: 84, luck: 94, energy: 88 },
    },
    "Neon City": {
      archetype: "The Signal Maker",
      icon: "⚡",
      theme: "Neon",
      vibe: "Thrived in high voltage and turned chaos into ideas.",
      prediction: "A late-night side project becomes your main chapter.",
      mantra: "Move fast. Build bold.",
      stats: { momentum: 95, luck: 85, energy: 93 },
    },
    Countryside: {
      archetype: "The Quiet Architect",
      icon: "🌿",
      theme: "Lotus",
      vibe: "Built real things quietly while everyone chased hype.",
      prediction: "Something you started low-key finally pays off big.",
      mantra: "Slow craft. Golden results.",
      stats: { momentum: 88, luck: 91, energy: 83 },
    },
  };

  const base = map[destination] || map.Mountains;
  const energyScore = Math.round((base.stats.momentum + base.stats.luck + base.stats.energy) / 3);

  return {
    ...base,
    energyScore,
    focusPillar: fuel,
    destination,
    name,
    source: "formula",
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const input = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(200).json(fallbackAnalyze(input));

  const prompt = `
Write a punchy Spotify-Wrapped-style 2026 forecast. Keep every line SHORT and scroll-stopping.

Inputs:
- Name: ${input.name || "Friend"}
- Destination: ${input.destination || "Mountains"}
- 2026 Pace: ${input.pace || "Steady Climb"}
- Ideal Sunday: ${input.sunday || "Solo recharge"}
- Fuel: ${input.fuel || "Freedom"}
- Highlight: ${input.highlight || "Kept going"}
- 2027 Wish: ${input.wish || "Growth"}

Return ONLY valid JSON:
{
  "archetype": "2-3 word title starting with The",
  "icon": "1 emoji",
  "theme": "exactly one of: ${VALID_THEMES.join(", ")}",
  "vibe": "ONE punchy sentence (max 11 words) summing up their 2026",
  "prediction": "ONE exciting sentence (max 11 words) predicting their 2027 plot twist",
  "mantra": "3-4 words separated by periods",
  "stats": { "momentum": 75-98, "luck": 75-98, "energy": 75-98 },
  "focusPillar": "1-2 words"
}
`.trim();

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    if (!response.ok) throw new Error(`Gemini error ${response.status}`);
    const json = await response.json();
    const parsed = JSON.parse(json?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
    if (!VALID_THEMES.includes(parsed.theme)) parsed.theme = "Marigold";

    const fb = fallbackAnalyze(input);
    const stats = parsed.stats || fb.stats;
    const energyScore = Math.round(((stats.momentum || 88) + (stats.luck || 88) + (stats.energy || 88)) / 3);
    return res.status(200).json({ ...fb, ...parsed, stats, energyScore, destination: input.destination || "Mountains", source: "ai" });
  } catch (err) {
    console.error("AI analyze fallback:", err);
    return res.status(200).json(fallbackAnalyze(input));
  }
}