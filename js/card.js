// Helper to wrap long text cleanly inside a maximum width on Canvas
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || "").split(" ");
  let line = "";
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currentY);
  return currentY + lineHeight;
}

export function renderVisionCard(canvas, summary) {
  const ctx = canvas.getContext("2d");
  const W = 1080;
  const H = 1920;
  canvas.width = W;
  canvas.height = H;

  // 1. Deep midnight purple background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0b0618");
  bg.addColorStop(0.5, "#1b0d3b");
  bg.addColorStop(1, "#0d1b36");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Soft glowing orbs (pink, cyan, gold)
  const orbs = [
    { x: 200, y: 320, r: 420, color: "rgba(255, 60, 172, 0.28)" },
    { x: 880, y: 680, r: 380, color: "rgba(43, 210, 255, 0.22)" },
    { x: 540, y: 1520, r: 460, color: "rgba(255, 209, 102, 0.18)" },
  ];
  orbs.forEach((orb) => {
    const g = ctx.createRadialGradient(orb.x, orb.y, 10, orb.x, orb.y, orb.r);
    g.addColorStop(0, orb.color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });

  // 3. Champagne sparkles
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = Math.random() * 3.5 + 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? "rgba(255,209,102,0.8)" : "rgba(255,255,255,0.45)";
    ctx.fill();
  }

  // 4. Outer glass frame
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // 5. Header badge
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166";
  ctx.font = "700 32px Outfit, sans-serif";
  ctx.fillText("2026 WRAPPED  →  2027 VISION", W / 2, 190);

  // 6. Big Year Score
  ctx.fillStyle = "#2bd2ff";
  ctx.font = "700 36px Outfit, sans-serif";
  ctx.fillText("2026 YEAR SCORE", W / 2, 340);

  const scoreGrad = ctx.createLinearGradient(260, 0, 820, 0);
  scoreGrad.addColorStop(0, "#ff3cac");
  scoreGrad.addColorStop(0.5, "#ffd166");
  scoreGrad.addColorStop(1, "#2bd2ff");
  ctx.fillStyle = scoreGrad;
  ctx.font = "800 180px Syne, sans-serif";
  ctx.fillText(`${summary.yearScore}`, W / 2, 520);

  ctx.fillStyle = "#b9aed9";
  ctx.font = "600 36px Outfit, sans-serif";
  ctx.fillText("OUT OF 100", W / 2, 580);

  // 7. Personality Archetype box
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(110, 680, W - 220, 260);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 680, W - 220, 260);

  ctx.fillStyle = "#b9aed9";
  ctx.font = "600 30px Outfit, sans-serif";
  ctx.fillText("MY 2027 ARCHETYPE", W / 2, 750);

  ctx.fillStyle = "#ffd166";
  ctx.font = "800 58px Syne, sans-serif";
  ctx.fillText(summary.personalityTitle, W / 2, 835);

  ctx.fillStyle = "#f7f4ff";
  ctx.font = "400 32px Outfit, sans-serif";
  ctx.fillText(summary.personalityTagline, W / 2, 895);

  // 8. 2027 Focus & Bold Intention
  ctx.fillStyle = "#2bd2ff";
  ctx.font = "700 34px Outfit, sans-serif";
  ctx.fillText(`2027 FOCUS: ${summary.focus2027.toUpperCase()}`, W / 2, 1110);

  ctx.fillStyle = "#f7f4ff";
  ctx.font = "700 52px Outfit, sans-serif";
  wrapText(ctx, `“${summary.goal2027}”`, W / 2, 1210, 840, 72);

  // 9. Footer watermark
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.font = "600 28px Outfit, sans-serif";
  ctx.fillText("Created with 2026 Wrapped + 2027 Vision Card", W / 2, 1790);
}

export function downloadVisionCard(canvas, filename = "2027-vision-card.png") {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}