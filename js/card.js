import { THEMES, TYPES, getTopKey, getTotalScore } from "./quiz.js";
import { PARTY } from "./effects.js";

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

  const [bg, a, b] = THEMES[data.theme] || THEMES.Marigold;

  // Base background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Soft glowing colour clouds
  [
    [0, 0, a],
    [1080, 650, PARTY[3]],
    [0, 1150, PARTY[4]],
    [1080, 1500, b],
    [200, 1920, PARTY[0]],
  ].forEach(([x, y, color]) => {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 850);
    glow.addColorStop(0, color + "aa");
    glow.addColorStop(1, color + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 1920);
  });

  // Mandala made from rotated petals
  ctx.save();
  ctx.translate(900, 270);
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    ctx.strokeStyle = PARTY[i % 6] + "cc";
    [180, 270, 360].forEach((r) => {
      ctx.beginPath();
      ctx.ellipse(r / 2, 0, r / 2, r / 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
  }
  ctx.restore();

  // Confetti stars
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = PARTY[i % 6];
    ctx.font = font(18 + ((i * 13) % 30));
    ctx.fillText("✦", (i * 397) % 1060, (i * 631) % 1900);
  }

  function write(text, x, y, width, size, color, weight = 800) {
    ctx.font = font(size, weight);
    ctx.fillStyle = color;
    const lines = [""];
    for (const word of String(text || "").split(/\s+/)) {
      const last = lines.length - 1;
      const test = (lines[last] + " " + word).trim();
      if (ctx.measureText(test).width > width && lines[last]) lines.push(word);
      else lines[last] = test;
    }
    for (const line of lines) {
      ctx.fillText(line, x, y, width);
      y += size * 1.2;
    }
    return y;
  }

  function fit(text, x, top, width, height, maxSize, color) {
    let size = maxSize;
    let lines = [""];
    for (; size > 20; size -= 2) {
      ctx.font = font(size);
      lines = [""];
      for (const word of String(text || "").split(/\s+/)) {
        const test = (lines.at(-1) + " " + word).trim();
        if (ctx.measureText(test).width > width && lines.at(-1)) lines.push(word);
        else lines[lines.length - 1] = test;
      }
      if (
        lines.length * size * 1.15 <= height &&
        lines.every((l) => ctx.measureText(l).width <= width)
      ) {
        break;
      }
    }
    ctx.fillStyle = color;
    const start = top + (height - lines.length * size * 1.15) / 2 + size * 0.9;
    lines.forEach((l, i) => ctx.fillText(l, x, start + i * size * 1.15, width));
  }

  function panel(x, y, w, h, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 44);
    else ctx.rect(x, y, w, h);
    ctx.fill();
  }

  // Hero Title
  const shine = ctx.createLinearGradient(80, 100, 700, 420);
  shine.addColorStop(0, "#ffffff");
  shine.addColorStop(0.5, a);
  shine.addColorStop(1, b);
  ctx.shadowColor = a;
  ctx.shadowBlur = 45;
  write("2027", 70, 350, 700, 290, shine);
  ctx.shadowBlur = 0;
  write(`${data.name || "My"}’s vision`, 80, 460, 900, 68, "#ffffff");

  // Personality badge and year score
  const topKey = getTopKey(data);
  const [typeName, typeIcon] = TYPES[topKey];
  panel(70, 520, 940, 170, "#ffffff");
  write(typeIcon, 110, 635, 110, 90, "#14121f");
  write(typeName, 240, 625, 520, 58, "#14121f");
  write(`${getTotalScore(data)}/100`, 790, 628, 190, 62, "#14121f");

  // Three gradient goal panels
  const pairs = [
    ["#ff5da2", "#ffb347"],
    ["#38f9d7", "#4facfe"],
    ["#f9f871", "#7be495"],
  ];
  [data.goal1, data.goal2, data.goal3].forEach((goal, i) => {
    const top = 750 + i * 250;
    const fill = ctx.createLinearGradient(70, top, 1010, top + 210);
    fill.addColorStop(0, pairs[i][0]);
    fill.addColorStop(1, pairs[i][1]);
    ctx.shadowColor = "#0009";
    ctx.shadowOffsetY = 18;
    ctx.shadowBlur = 30;
    panel(70, top, 940, 210, fill);
    ctx.shadowColor = "transparent";
    write(`0${i + 1}`, 110, top + 135, 130, 90, "#14121f88");
    fit(goal || "Dream big in 2027", 270, top + 20, 690, 170, 66, "#14121f");
  });

  // Carrying forward word panel
  panel(70, 1540, 940, 310, "#00000066");
  write("Carrying forward from 2026", 120, 1630, 840, 44, a, 400);
  fit(data.word || "Growth", 120, 1655, 840, 175, 140, "#ffffff");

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