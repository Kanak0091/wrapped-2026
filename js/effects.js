export const PARTY = ["#ff2e93", "#ffd60a", "#00f5d4", "#3a86ff", "#b517ff", "#ff7b00"];

export function isReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// 1. Web Audio API sound effects
export function createSoundManager(toggleBtn) {
  let enabled = false;
  let audioCtx = null;

  function ensureContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }

  function play(type = "pop") {
    if (!enabled) return;
    ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "slide") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "celebrate") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(300 + Math.random() * 260, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      enabled = !enabled;
      toggleBtn.textContent = enabled ? "🔊" : "🔇";
      toggleBtn.title = enabled ? "Sound on" : "Sound off";
      if (enabled) play("slide");
    });
  }

  return { play };
}

// 2. Fireworks & floating sparks canvas (#fx)
export function createFireworks(canvas, sound) {
  if (!canvas) return { burst() {}, celebrate() {} };
  const ctx = canvas.getContext("2d");
  if (!ctx) return { burst() {}, celebrate() {} };

  let sparks = [];
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  function burst(bx, by, count = 60) {
    if (isReducedMotion()) return;
    if (sound) sound.play("pop");
    const x = bx ?? Math.random() * canvas.width;
    const y = by ?? Math.random() * canvas.height * 0.6;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 6.283;
      const speed = Math.random() * 7 + 1;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        c: PARTY[i % PARTY.length],
      });
    }
  }

  function celebrate() {
    if (isReducedMotion()) return;
    if (sound) sound.play("celebrate");
    const w = canvas.width;
    const h = canvas.height;
    burst(w * 0.25, h * 0.3, 60);
    setTimeout(() => burst(w * 0.75, h * 0.3, 60), 220);
    setTimeout(() => burst(w * 0.5, h * 0.22, 70), 450);
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!isReducedMotion() && Math.random() < 0.2) {
      sparks.push({
        x: Math.random() * canvas.width,
        y: canvas.height,
        vx: 0,
        vy: -3,
        life: 1,
        c: "#fff8",
      });
    }

    sparks = sparks.filter((p) => p.life > 0);
    for (const p of sparks) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy = p.vy * 0.97 + 0.06;
      p.life -= 0.012;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  loop();

  return { burst, celebrate };
}

// 3. Interactive Constellation Sky Background (#sky)
export function createInteractiveSky(canvas, getAccentColor, fireworks) {
  if (!canvas) return;
  const g = canvas.getContext("2d");
  if (!g) return;

  const pointer = { x: -999, y: -999 };
  let dots = [];

  function fillSky() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(110, Math.floor((canvas.width * canvas.height) / 11000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: Math.random() - 0.5,
      vy: Math.random() - 0.5,
      r: Math.random() * 2.5 + 1,
    }));
  }

  window.addEventListener("resize", fillSky);
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("pointerup", (e) => {
    if (e.pointerType === "touch") {
      pointer.x = -999;
      pointer.y = -999;
    }
  });
  window.addEventListener("pointerdown", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (fireworks && !e.target.closest("button, input, textarea, #slide, #cv")) {
      fireworks.burst(e.clientX, e.clientY, 55);
    }
  });

  function drawLine(p, q, reach, color) {
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    if (d > reach) return;
    g.globalAlpha = 1 - d / reach;
    g.strokeStyle = color;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(q.x, q.y);
    g.stroke();
  }

  function drawSky() {
    const a = getAccentColor ? getAccentColor() : "#ffb000";
    g.clearRect(0, 0, canvas.width, canvas.height);

    // Soft glow following the pointer
    const glow = g.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
    glow.addColorStop(0, a + "66");
    glow.addColorStop(1, a + "00");
    g.globalAlpha = 1;
    g.fillStyle = glow;
    g.fillRect(0, 0, canvas.width, canvas.height);

    const calm = isReducedMotion();
    dots.forEach((p, i) => {
      if (!calm) {
        p.x = (p.x + p.vx + canvas.width) % canvas.width;
        p.y = (p.y + p.vy + canvas.height) % canvas.height;
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 110) {
          p.x += (dx / d) * 4;
          p.y += (dy / d) * 4;
        }
      }
      for (const q of dots.slice(i + 1)) {
        drawLine(p, q, 110, PARTY[i % PARTY.length]);
      }
      drawLine(p, pointer, 190, a);
      g.globalAlpha = 1;
      g.fillStyle = PARTY[i % PARTY.length];
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, 6.283);
      g.fill();
    });

    requestAnimationFrame(drawSky);
  }

  fillSky();
  drawSky();
}

// 4. Live 2027 countdown + World Cities clock
export function startCountdown({ daysEl, hoursEl, minsEl, secsEl, citiesEl, onMidnight }) {
  const target = new Date("2027-01-01T00:00:00").getTime();
  const isDemo = new URLSearchParams(window.location.search).has("demo");
  let fired = false;

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  const set = (el, val) => {
    if (el) el.textContent = val;
  };

  const cities = {
    Auckland: "Pacific/Auckland",
    Tokyo: "Asia/Tokyo",
    Delhi: "Asia/Kolkata",
    London: "Europe/London",
    "New York": "America/New_York",
  };

  function tick() {
    const now = Date.now();
    const diff = isDemo ? 0 : target - now;

    if (diff <= 0) {
      set(daysEl, "00");
      set(hoursEl, "00");
      set(minsEl, "00");
      set(secsEl, "00");
      if (!fired) {
        fired = true;
        if (onMidnight) onMidnight();
      }
    } else {
      const totalSecs = Math.floor(diff / 1000);
      set(daysEl, pad(Math.floor(totalSecs / 86400)));
      set(hoursEl, pad(Math.floor((totalSecs % 86400) / 3600)));
      set(minsEl, pad(Math.floor((totalSecs % 3600) / 60)));
      set(secsEl, pad(totalSecs % 60));
    }

    if (citiesEl) {
      const dateObj = new Date(now);
      citiesEl.textContent = Object.entries(cities)
        .map(([city, timeZone]) => {
          const year = new Intl.DateTimeFormat("en", { timeZone, year: "numeric" }).format(dateObj);
          const time = new Intl.DateTimeFormat("en", {
            timeZone,
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
          }).format(dateObj);
          return `${city}: ${+year >= 2027 ? "already in 2027" : time}`;
        })
        .join(" · ");
    }
  }

  tick();
  setInterval(tick, 1000);
}