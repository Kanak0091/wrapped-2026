import { THEMES, TYPES, getTopKey, getTotalScore } from "./quiz.js";

const font = (size, weight = 800) =>
  `${weight} ${size}px "Bricolage Grotesque", system-ui, sans-serif`;

export async function drawVisionCard(canvas, data) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  try {
    await Promise.all([
      document.fonts.load(font(80)),
      document.fonts.load(font(40, 400)),
    ]);
  } catch {}

  const palette = THEMES[data.theme] || THEMES.Marigold;
  const bg = palette[0] || "#140d04";
  const a = palette[1] || "#FDE802";
  const b = palette[2] || "#FF901B";
  const c = palette[3] || a;

  const W = 1080;
  const H = 1920;

  // 1. Deep, refined gradient base
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, bg);
  baseGrad.addColorStop(1, "#0b0914");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Soft ambient lighting orbs (subtle & modern)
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

  // 3. Subtle geometric corner arcs (clean accent, never overlaps text)
  ctx.save();
  ctx.translate(W - 80, 180);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  [220, 320, 420].forEach((r) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();

  // Helpers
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

  function fit(text, x, top, width, height, maxSize, color, weight = 700) {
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
        lines.length * size * 1.18 <= height &&
        lines.every((l) => ctx.measureText(l).width <= width)
      ) {
        break;
      }
    }
    ctx.fillStyle = color;
    ctx.font = font(size, weight);
    const start = top + (height - lines.length * size * 1.18) / 2 + size * 0.85;
    lines.forEach((l, i) => ctx.fillText(l, x, start + i * size * 1.18, width));
  }

  // 4. Outer editorial frame
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(42, 42, W - 84, H - 84, 52);
  else ctx.rect(42, 42, W - 84, H - 84);
  ctx.stroke();

  // 5. Top Eyebrow & Hero Title
  write("2026 WRAPPED  •  VISION CARD", 86, 130, 900, 28, "rgba(255,255,255,0.65)", 400);

  const heroGrad = ctx.createLinearGradient(86, 180, 760, 420);
  heroGrad.addColorStop(0, "#ffffff");
  heroGrad.addColorStop(0.55, a);
  heroGrad.addColorStop(1, b);
  write("2027", 80, 390, 900, 250, heroGrad, 800);
  write(`${data.name || "My"}’s Vision`, 86, 480, 900, 62, "#ffffff", 700);

  // Subtle divider line
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.fillRect(86, 525, W - 172, 2);

  // 6. Personality & Score Glass Card
  const topKey = getTopKey(data);
  const [typeName, typeIcon] = TYPES[topKey];
  glassPanel(80, 570, W - 160, 170, 34, 0.09, 0.24);
  write(typeIcon, 125, 682, 100, 76, "#ffffff", 400);
  write("ARCHETYPE", 240, 628, 480, 24, "rgba(255,255,255,0.58)", 400);
  write(typeName, 240, 688, 500, 52, "#ffffff", 800);

  // Score pill on the right
  ctx.fillStyle = a;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(W - 295, 610, 175, 90, 24);
  else ctx.rect(W - 295, 610, 175, 90);
  ctx.fill();
  write(`${getTotalScore(data)}/100`, W - 207, 670, 160, 44, "#0b0914", 800, "center");

  // 7. Section label for Goals
  write("2027 PRIORITIES", 86, 815, 900, 26, "rgba(255,255,255,0.58)", 400);

  // Three sleek frosted-glass goal rows
  [data.goal1, data.goal2, data.goal3].forEach((goal, i) => {
    const top = 845 + i * 215;
    glassPanel(80, top, W - 160, 185, 32, 0.07, 0.18);

    // Accent bar on left edge
    ctx.fillStyle = i === 0 ? a : i === 1 ? b : c;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(110, top + 45, 8, 95, 4);
    else ctx.rect(110, top + 45, 8, 95);
    ctx.fill();

    write(`0${i + 1}`, 145, top + 112, 110, 56, "rgba(255,255,255,0.45)", 800);
    fit(goal || "Dream big in 2027", 250, top + 20, W - 365, 145, 52, "#ffffff", 700);
  });

  // 8. "Carrying forward" Word Card
  glassPanel(80, 1525, W - 160, 235, 36, 0.1, 0.22);
  write("CARRYING FORWARD FROM 2026", 125, 1585, 820, 26, a, 700);
  fit(data.word || "Growth", 125, 1600, 820, 130, 96, "#ffffff", 800);

  // 9. Clean Minimal Footer
  write("wrapped-2026  •  made for 2027", W / 2, 1825, 800, 26, "rgba(255,255,255,0.45)", 400, "center");

  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  return blob
    ? new File([blob], "my-2027-vision.png", { type: "image/png" })
    : null;
}

export function downloadCanvas(canvas) {
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement("a"), {
      href: url,
      download: "my-2027-vision.png",
    });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}