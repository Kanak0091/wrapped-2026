import { THEMES } from "./quiz.js";

const font = (size, weight = 800) =>
  `${weight} ${size}px "Bricolage Grotesque", system-ui, sans-serif`;

export async function drawVisionCard(canvas, data, analysis) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  try {
    await Promise.all([
      document.fonts.load(font(80)),
      document.fonts.load(font(40, 400)),
    ]);
  } catch {}

  const palette = THEMES[analysis?.theme || data.theme] || THEMES.Marigold;
  const bg = palette[0] || "#0b1026";
  const a = palette[1] || "#FDE802";
  const b = palette[2] || "#FF901B";
  const c = palette[3] || a;

  const W = 1080;
  const H = 1920;

  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, bg);
  baseGrad.addColorStop(1, "#0b0914");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  [
    [150, 220, a, 750, "44"],
    [950, 780, b, 700, "38"],
    [220, 1650, c, 780, "33"],
  ].forEach(([x, y, color, radius, alpha]) => {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color + alpha);
    glow.addColorStop(1, color + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  });

  function glassPanel(x, y, w, h, r = 36, fillAlpha = 0.08, borderAlpha = 0.22) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${fillAlpha})`;
    ctx.strokeStyle = `rgba(255, 255, 255, ${borderAlpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function write(text, x, y, width, size, color, weight = 800, align = "left") {
    ctx.font = font(size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(String(text || ""), x, y, width);
    ctx.textAlign = "left";
  }

  function fit(text, x, top, width, height, maxSize, color, weight = 600) {
    let size = maxSize;
    let lines = [""];
    for (; size > 24; size -= 2) {
      ctx.font = font(size, weight);
      lines = [""];
      for (const word of String(text || "").split(/\s+/)) {
        const test = (lines.at(-1) + " " + word).trim();
        if (ctx.measureText(test).width > width && lines.at(-1)) lines.push(word);
        else lines[lines.length - 1] = test;
      }
      if (
        lines.length * size * 1.2 <= height &&
        lines.every((l) => ctx.measureText(l).width <= width)
      ) break;
    }
    ctx.fillStyle = color;
    ctx.font = font(size, weight);
    const start = top + (height - lines.length * size * 1.2) / 2 + size * 0.85;
    lines.forEach((l, i) => ctx.fillText(l, x, start + i * size * 1.2, width));
  }

  // Eyebrow & Hero
  write("2026 WRAPPED  •  AI FORECAST", 86, 130, 900, 28, "rgba(255,255,255,0.65)", 400);
  const heroGrad = ctx.createLinearGradient(86, 180, 760, 420);
  heroGrad.addColorStop(0, "#ffffff");
  heroGrad.addColorStop(0.55, a);
  heroGrad.addColorStop(1, b);
  write("2027", 80, 390, 900, 250, heroGrad, 800);
  write(`${data.name || "My"}’s Forecast`, 86, 480, 900, 60, "#ffffff", 700);

  // Archetype Panel
  glassPanel(80, 560, W - 160, 190, 34, 0.09, 0.24);
  write(analysis?.icon || "✨", 125, 682, 100, 76, "#ffffff", 400);
  write("DECODED ARCHETYPE", 240, 622, 500, 24, "rgba(255,255,255,0.58)", 400);
  write(analysis?.archetype || "The Trailblazer", 240, 684, 520, 52, "#ffffff", 800);

  ctx.fillStyle = a;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(W - 295, 610, 175, 90, 24);
  else ctx.rect(W - 295, 610, 175, 90);
  ctx.fill();
  write(`${analysis?.energyScore || 88}/100`, W - 207, 670, 160, 44, "#0b0914", 800, "center");

  // Insight Panel
  glassPanel(80, 795, W - 160, 330, 34, 0.07, 0.18);
  write("2026 HIDDEN INSIGHT", 125, 855, 820, 26, a, 700);
  fit(analysis?.insight || "You quietly leveled up in ways that matter.", 125, 880, W - 250, 210, 42, "#ffffff", 500);

  // Prediction Panel
  glassPanel(80, 1165, W - 160, 310, 34, 0.09, 0.24);
  write("2027 PLOT TWIST", 125, 1225, 820, 26, b, 700);
  fit(analysis?.prediction || "A bold move early in 2027 opens your biggest door yet.", 125, 1250, W - 250, 195, 44, "#ffffff", 700);

  // Mantra Panel
  glassPanel(80, 1520, W - 160, 220, 36, 0.1, 0.22);
  write("2027 MANTRA", 125, 1580, 820, 26, "rgba(255,255,255,0.65)", 400);
  fit(analysis?.mantra || "Move bold. Stay clear.", 125, 1595, W - 250, 115, 72, "#ffffff", 800);

  write("wrapped-2026  •  decoded for 2027", W / 2, 1825, 800, 26, "rgba(255,255,255,0.45)", 400, "center");

  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  return blob ? new File([blob], "my-2027-forecast.png", { type: "image/png" }) : null;
}

export function downloadCanvas(canvas) {
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement("a"), {
      href: url,
      download: "my-2027-forecast.png",
    });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}