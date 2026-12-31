const VALID_THEMES = ["Marigold", "Vivid Night", "Lotus", "Monsoon", "Firework", "Neon"];

function fallbackAnalyze(input) {
  const { name = "Friend", destination = "Mountains", pace = "Steady Climb", sunday = "Solo recharge", fuel = "Freedom" } = input;

  const map = {
    Mountains: {
      archetype: "The Horizon Seeker",
      icon: "🏔️",
      theme: "Monsoon",
      tagline: "Quiet power beats loud noise.",
      insight: `Pairing a ${pace.toLowerCase()} year with a pull toward the mountains says you didn't just survive 2026—you outgrew the noise. You recharge when you can see the whole map from above.`,
      prediction: "In 2027, one deliberate step back will unlock the biggest leap forward you've taken in three years.",
      mantra: "Clear mind. High ground.",
    },
    Beach: {
      archetype: "The Tide Shifter",
      icon: "🌊",
      theme: "Marigold",
      tagline: "You move in rhythms, not straight lines.",
      insight: `Your ${pace.toLowerCase()} energy combined with a craving for the coast shows you are ready to stop forcing outcomes. Your best work happens when you give yourself room to breathe.`,
      prediction: "Mid-2027 brings a spontaneous invitation that reroutes your routine in the best possible way.",
      mantra: "Stay fluid. Shine bright.",
    },
    "Neon City": {
      archetype: "The Signal Maker",
      icon: "⚡",
      theme: "Neon",
      tagline: "Built for speed, wired for what's next.",
      insight: `Choosing a neon skyline after a ${pace.toLowerCase()} year proves you thrive in high-voltage environments. Even when things felt chaotic, you were quietly collecting ideas for your next move.`,
      prediction: "A late-night conversation or side project in 2027 turns into a defining chapter for you.",
      mantra: "Move fast. Build bold.",
    },
    Countryside: {
      archetype: "The Quiet Architect",
      icon: "🌿",
      theme: "Lotus",
      tagline: "Deep roots create unstoppable momentum.",
      insight: `Gravitation toward calm ground plus "${sunday}" means you value real craftsmanship over quick hype. While everyone else chased trends in 2026, you built something that actually lasts.`,
      prediction: "2027 rewards your patience: something you started quietly will finally pay off publicly.",
      mantra: "Slow craft. Golden results.",
    },
  };

  const base = map[destination] || map.Mountains;
  const energyScore = pace === "Sprint" ? 91 : pace === "Rollercoaster" ? 84 : pace === "Steady Climb" ? 88 : 79;

  return {
    ...base,
    energyScore,
    focusPillar: fuel,
    name,
    source: "formula",
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const input = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json(fallbackAnalyze(input));
  }

  const prompt = `
You are a witty, insightful cultural analyst writing a Spotify-Wrapped-style 2026 Year Decoder and 2027 Prediction for a user.
Do NOT just repeat their answers back verbatim—synthesize hidden patterns between their indirect choices and their short highlight/wish.

User inputs:
- Name: ${input.name || "Friend"}
- 2027 Escape Destination: ${input.destination || "Mountains"}
- 2026 Pace: ${input.pace || "Steady Climb"}
- Ideal Sunday: ${input.sunday || "Solo recharge"}
- Core Fuel: ${input.fuel || "Freedom"}
- 2026 Highlight (vague): ${input.highlight || "Kept going"}
- 2027 Wish (vague): ${input.wish || "More peace and growth"}

Return ONLY valid JSON with these exact keys:
{
  "archetype": "2-3 word cool title starting with The",
  "icon": "single relevant emoji",
  "theme": "MUST be exactly one of: ${VALID_THEMES.join(", ")}",
  "tagline": "punchy 5-8 word tagline",
  "insight": "2 sharp sentences decoding what their answers reveal about their 2026 without parroting them",
  "prediction": "1-2 exciting, specific-feeling sentences predicting a plot twist or breakthrough in 2027",
  "mantra": "3-5 word mantra separated by periods",
  "energyScore": integer between 72 and 98,
  "focusPillar": "1-2 word core theme for 2027"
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
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(text);

    if (!VALID_THEMES.includes(parsed.theme)) parsed.theme = "Marigold";
    return res.status(200).json({ ...fallbackAnalyze(input), ...parsed, source: "ai" });
  } catch (err) {
    console.error("AI analyze fallback:", err);
    return res.status(200).json(fallbackAnalyze(input));
  }
}