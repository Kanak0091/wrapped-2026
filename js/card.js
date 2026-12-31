import { THEMES } from "./quiz.js";

const font = (size, weight = 800) =>
  `${weight} ${size}px "Bricolage Grotesque", system-ui, sans-serif`;

function drawSceneArt(ctx, W, H, destination, a, b) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = a;

  if (destination === "Mountains") {
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.lineTo(280, 470);
    ctx.lineTo(540, 700);
    ctx.lineTo(820, 420);
    ctx.lineTo(W, 690);
    ctx.lineTo(W, 820);
    ctx.lineTo(0, 820);
    ctx.closePath();
    ctx.fill();
  } else if (destination === "Beach") {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.strokeStyle = i % 2 === 0 ? a : b;
      ctx.lineWidth = 10;
      for (let x = 0; x <= W; x += 20) {
        const y = 610 + i * 38 + Math.sin(x * 0.01 + i) * 24;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (destination === "Neon City") {
    const heights = [180, 260, 140, 340, 210, 290, 160, 320, 240, 190];
    heights.forEach((h, i) => {
      ctx.fillStyle = i % 2 === 0 ? a : b;
      ctx.fillRect(i * 110 + 10, 780 - h, 82, h);
    });
  } else {
    ctx.beginPath();
    ctx.arc(820, 480, 170, 0, Math.PI * 2);
    ctx.fillStyle = a;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(320, 900, 560, Math.PI, 0);
    ctx.fillStyle = b;
    ctx.fill();
  }
  ctx.restore();
}

export async function drawVisionCard(canvas, data, analysis) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  try {
    await Promise.all([document.fonts.load(font(80)), document.fonts.load(font(40, 400))]);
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
    [150, 220, a, 750, "48"],
    [950, 780, b, 700, "40"],
    [220, 1650, c, 780, "36"],
  ].forEach(([x, y, color, radius, alpha]) => {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color + alpha);
    glow.addColorStop(1, color + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  });

  drawSceneArt(ctx, W, H, analysis?.destination || data.destination || "Mountains", a, b);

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
      if (lines.length * size * 1.2 <= height && lines.every((l) => ctx.measureText(l).width <= width)) break;
    }
    ctx.fillStyle = color;
    ctx.font = font(size, weight);
    const start = top + (height - lines.length * size * 1.2) / 2 + size * 0.85;
    lines.forEach((l, i) => ctx.fillText(l, x, start + i * size * 1.2, width));
  }

  // Hero
  write("2026 WRAPPED  •  FORECAST", 86, 130, 900, 28, "rgba(255,255,255,0.68)", 400);
  const heroGrad = ctx.createLinearGradient(86, 180, 760, 420);
  heroGrad.addColorStop(0, "#ffffff");
  heroGrad.addColorStop(0.55, a);
  heroGrad.addColorStop(1, b);
  write("2027", 80, 390, 900, 250, heroGrad, 800);
  write(`${data.name || "My"}’s Vibe`, 86, 480, 900, 62, "#ffffff", 700);

  // Archetype Pill
  glassPanel(80, 580, W - 160, 185, 34, 0.1, 0.26);
  write(analysis?.icon || "✨", 125, 700, 100, 76, "#ffffff", 400);
  write("ARCHETYPE", 240, 642, 500, 24, "rgba(255,255,255,0.6)", 400);
  write(analysis?.archetype || "The Horizon Seeker", 240, 702, 540, 52, "#ffffff", 800);

  // 3 Visual Stat Bars
  const stats = analysis?.stats || { momentum: 88, luck: 86, energy: 90 };
  glassPanel(80, 810, W - 160, 355, 34, 0.08, 0.2);
  write("2026 STATS", 125, 875, 820, 26, a, 700);
  [
    ["MOMENTUM", stats.momentum, a],
    ["PLOT-TWIST LUCK", stats.luck, b],
    ["ENERGY", stats.energy, c],
  ].forEach(([label, val, col], i) => {
    const y = 945 + i * 74;
    write(label, 125, y, 420, 26, "rgba(255,255,255,0.85)", 700);
    write(`${val}%`, W - 125, y, 160, 26, "#ffffff", 800, "right");
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(125, y + 14, W - 250, 20, 10);
    else ctx.rect(125, y + 14, W - 250, 20);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    const fillW = ((W - 250) * Math.max(10, Math.min(100, val))) / 100;
    if (ctx.roundRect) ctx.roundRect(125, y + 14, fillW, 20, 10);
    else ctx.rect(125, y + 14, fillW, 20);
    ctx.fill();
  });

  // Short Prediction
  glassPanel(80, 1215, W - 160, 280, 34, 0.1, 0.24);
  write("2027 PLOT TWIST", 125, 1278, 820, 26, b, 700);
  fit(analysis?.prediction || "One bold move unlocks your biggest door yet.", 125, 1300, W - 250, 160, 52, "#ffffff", 700);

  // Mantra
  glassPanel(80, 1540, W - 160, 205, 36, 0.12, 0.26);
  write("2027 MANTRA", 125, 1598, 820, 24, "rgba(255,255,255,0.65)", 400);
  fit(analysis?.mantra || "Move bold. Stay clear.", 125, 1612, W - 250, 105, 68, "#ffffff", 800);

  write("wrapped-2026  •  made for 2027", W / 2, 1825, 800, 26, "rgba(255,255,255,0.45)", 400, "center");

  // Interactive 3D tilt on cursor move
  canvas.onmousemove = (e) => {
    const r = canvas.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
    canvas.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(1.015)`;
  };
  canvas.onmouseleave = () => {
    canvas.style.transform = "";
  };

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