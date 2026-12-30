const COLORS = ["#ff3cac", "#ffd166", "#2bd2ff", "#a66cff", "#ffffff"];

export function isReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// 1. Simple Web Audio API sound effects (zero external MP3 files!)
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

// 2. Tap Fireworks & Confetti engine
export function createFireworks(canvas, sound) {
  if (!canvas) {
    return { burst() {}, celebrate() {} };
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { burst() {}, celebrate() {} };
  }

  const particles = [];
  let animId = null;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  function burst(x, y, count = 26) {
    if (isReducedMotion()) return;
    if (sound) sound.play("pop");

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = Math.random() * 4.5 + 1.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        alpha: 1,
        radius: Math.random() * 3.5 + 1.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }
    if (!animId) loop();
  }

  function celebrate() {
    if (isReducedMotion()) return;
    if (sound) sound.play("celebrate");
    const w = canvas.width;
    const h = canvas.height;
    burst(w * 0.25, h * 0.3, 40);
    setTimeout(() => burst(w * 0.75, h * 0.3, 40), 220);
    setTimeout(() => burst(w * 0.5, h * 0.22, 50), 450);
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08; // gentle gravity
      p.alpha -= 0.018;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    if (particles.length > 0) {
      animId = requestAnimationFrame(loop);
    } else {
      animId = null;
    }
  }

  // Launch fireworks wherever the user taps/clicks
  window.addEventListener("pointerdown", (e) => {
    burst(e.clientX, e.clientY, 20);
  });

  return { burst, celebrate };
}

// 3. Live 2027 countdown + ?demo midnight trigger
export function startCountdown({ daysEl, hoursEl, minsEl, secsEl, onMidnight }) {
  const target = new Date("2027-01-01T00:00:00").getTime();
  const isDemo = new URLSearchParams(window.location.search).has("demo");
  let fired = false;

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  function set(el, value) {
    if (el) el.textContent = value;
  }

  function tick() {
    const diff = isDemo ? 0 : target - Date.now();
    if (diff <= 0) {
      set(daysEl, "00");
      set(hoursEl, "00");
      set(minsEl, "00");
      set(secsEl, "00");
      if (!fired) {
        fired = true;
        if (onMidnight) onMidnight();
      }
      return;
    }

    const totalSecs = Math.floor(diff / 1000);
    set(daysEl, pad(Math.floor(totalSecs / 86400)));
    set(hoursEl, pad(Math.floor((totalSecs % 86400) / 3600)));
    set(minsEl, pad(Math.floor((totalSecs % 3600) / 60)));
    set(secsEl, pad(totalSecs % 60));
  }

  tick();
  setInterval(tick, 1000);
}