// Escapes user text so it can safely be rendered in HTML (prevents XSS)
export function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildSlides(summary) {
  return [
    {
      kicker: "2026 Wrapped",
      big: `${summary.yearScore} / 100`,
      copy: `Your overall 2026 score, blending your energy (${summary.energy}/10) and growth (${summary.growth}/10).`,
    },
    {
      kicker: "Your Core Vibe",
      big: escapeHtml(summary.vibe),
      copy: `You carried ${escapeHtml(summary.vibe.toLowerCase())} energy through every twist of 2026.`,
    },
    {
      kicker: "Proudest Moment",
      big: "✨",
      copy: `“${escapeHtml(summary.highlight)}”`,
    },
    {
      kicker: "Scratch to Reveal",
      big: "",
      copy: "Rub the gold foil below with your finger or mouse to uncover your 2027 archetype!",
      scratchTitle: summary.personalityTitle,
      scratchTagline: summary.personalityTagline,
    },
    {
      kicker: `2027 Focus: ${escapeHtml(summary.focus2027)}`,
      big: "2027 →",
      copy: `“${escapeHtml(summary.goal2027)}”`,
    },
  ];
}

function initScratchCard(canvas) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  // Draw shiny gold foil overlay
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#ffd166");
  grad.addColorStop(0.5, "#ff9f1c");
  grad.addColorStop(1, "#ffe599");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#160c30";
  ctx.font = "bold 15px Outfit, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SCRATCH HERE ✨", w / 2, h / 2 + 5);

  let scratching = false;

  const scratchAt = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * w;
    const y = ((clientY - rect.top) / rect.height) * h;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  };

  canvas.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    scratching = true;
    scratchAt(e);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!scratching) return;
    e.stopPropagation();
    scratchAt(e);
  });
  window.addEventListener("pointerup", () => {
    scratching = false;
  });
}

export function startStoryDeck({ stageEl, barsEl, summary, onSound }) {
  const slides = buildSlides(summary);
  let index = 0;
  let progress = 0;
  let paused = false;
  let timerId = null;
  let touchStartX = null;

  const SLIDE_MS = 5500;
  const TICK_MS = 100;

  // Build top progress bars
  barsEl.innerHTML = slides
    .map(() => `<div class="story-bar"><div class="story-bar-fill"></div></div>`)
    .join("");
  const fills = Array.from(barsEl.querySelectorAll(".story-bar-fill"));

  function updateBars() {
    fills.forEach((fill, i) => {
      if (i < index) fill.style.width = "100%";
      else if (i === index) fill.style.width = `${progress}%`;
      else fill.style.width = "0%";
    });
  }

  function renderSlide() {
    const s = slides[index];
    progress = 0;
    if (onSound) onSound("slide");

    let scratchHtml = "";
    if (s.scratchTitle) {
      scratchHtml = `
        <div class="scratch-wrap">
          <div class="scratch-secret">${escapeHtml(s.scratchTitle)}</div>
          <canvas class="scratch-canvas" width="260" height="110"></canvas>
        </div>
        <p class="muted">${escapeHtml(s.scratchTagline)}</p>
      `;
    }

    stageEl.innerHTML = `
      <div class="slide-animate">
        <p class="slide-kicker">${s.kicker}</p>
        ${s.big ? `<h2 class="slide-big">${s.big}</h2>` : ""}
        <p class="slide-copy">${s.copy}</p>
        ${scratchHtml}
      </div>
    `;

    const scratchCanvas = stageEl.querySelector(".scratch-canvas");
    if (scratchCanvas) initScratchCard(scratchCanvas);
    updateBars();
  }

  function next() {
    if (index < slides.length - 1) {
      index += 1;
      renderSlide();
    } else {
      stop();
    }
  }

  function prev() {
    if (index > 0) {
      index -= 1;
      renderSlide();
    } else {
      progress = 0;
      updateBars();
    }
  }

  function stop() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  // Auto-advance timer
  stop();
  renderSlide();
  timerId = setInterval(() => {
    if (paused) return;
    // Pause auto-advance on the scratch card so user has time to scratch
    if (slides[index].scratchTitle) return;
    progress += (TICK_MS / SLIDE_MS) * 100;
    if (progress >= 100) next();
    else updateBars();
  }, TICK_MS);

  // Hold to pause
  stageEl.onpointerdown = () => { paused = true; };
  stageEl.onpointerup = () => { paused = false; };
  stageEl.onpointerleave = () => { paused = false; };

  // Swipe support
  stageEl.ontouchstart = (e) => {
    touchStartX = e.touches[0].clientX;
    paused = true;
  };
  stageEl.ontouchend = (e) => {
    paused = false;
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx > 50) prev();
    else if (dx < -50) next();
    touchStartX = null;
  };

  return { next, prev, stop };
}