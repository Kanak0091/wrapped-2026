export function createSlideDeck({ fireworks, sound, onComplete }) {
  const slideEl = document.getElementById("slide");
  const barsEl = document.getElementById("bars");
  const prevBtn = document.getElementById("prev");
  const fwdBtn = document.getElementById("fwd");

  let index = 0;
  let revealed = false;
  let currentAnalysis = null;

  function renderBars() {
    if (!barsEl) return;
    barsEl.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const bar = document.createElement("i");
      const fill = document.createElement("span");
      fill.style.transform = i <= index ? "scaleX(1)" : "scaleX(0)";
      bar.append(fill);
      barsEl.append(bar);
    }
  }

  function animateCount(el, target) {
    let val = 0;
    const step = Math.max(1, Math.round(target / 24));
    const timer = setInterval(() => {
      val = Math.min(target, val + step);
      el.textContent = `${val}/100`;
      if (val >= target) clearInterval(timer);
    }, 28);
  }

  function render() {
    if (!slideEl || !currentAnalysis) return;
    const a = currentAnalysis;
    const stats = a.stats || { momentum: 88, luck: 86, energy: 90 };
    renderBars();

    if (index === 0) {
      slideEl.innerHTML = `
        <div class="pill" style="display:inline-block;margin-bottom:14px;">2026 DECODED</div>
        <div class="hero-badge">${a.icon || "✨"}</div>
        <h2 style="font-size:2.2rem;margin-bottom:8px;">${a.archetype}</h2>
        <p class="lead" style="font-size:1.15rem;">${a.vibe}</p>
        <div style="margin-top:16px;font-size:2.6rem;font-weight:800;color:var(--a);" id="score-counter">0/100</div>
      `;
      const counter = document.getElementById("score-counter");
      if (counter) animateCount(counter, a.energyScore || 88);
    } else if (index === 1) {
      slideEl.innerHTML = `
        <div class="pill" style="display:inline-block;margin-bottom:14px;">YOUR 2026 STATS</div>
        <h2 style="font-size:1.9rem;">Energy Breakdown</h2>
        <div class="stat-bars">
          ${[
            ["Momentum", stats.momentum],
            ["Plot-Twist Luck", stats.luck],
            ["Main Character Energy", stats.energy],
          ]
            .map(
              ([label, val]) => `
            <div class="stat-row">
              <div class="stat-label"><span>${label}</span><span>${val}%</span></div>
              <div class="stat-track"><div class="stat-fill" data-target="${val}%"></div></div>
            </div>
          `
            )
            .join("")}
        </div>
      `;
      requestAnimationFrame(() => {
        slideEl.querySelectorAll(".stat-fill").forEach((el) => {
          el.style.width = el.dataset.target;
        });
      });
    } else {
      if (!revealed) {
        slideEl.innerHTML = `
          <div class="pill" style="display:inline-block;margin-bottom:10px;">2027 FORECAST</div>
          <h2 style="font-size:1.9rem;">Crack open your 2027</h2>
          <button type="button" class="reveal-orb" id="orb-btn">TAP TO<br/>REVEAL</button>
          <p class="lead" style="font-size:0.9rem;opacity:0.75;">See your plot twist & mantra</p>
        `;
        document.getElementById("orb-btn")?.addEventListener("click", () => {
          revealed = true;
          fireworks?.celebrate();
          render();
        });
      } else {
        slideEl.innerHTML = `
          <div class="pill" style="display:inline-block;margin-bottom:14px;">2027 PLOT TWIST</div>
          <h2 style="font-size:1.85rem;line-height:1.25;margin-bottom:14px;">${a.prediction}</h2>
          <div style="margin-top:16px;font-size:1.25rem;font-weight:800;color:var(--a);letter-spacing:0.05em;">${a.mantra}</div>
        `;
      }
    }

    if (fwdBtn) fwdBtn.textContent = index === 2 ? "See My Vision Card" : "Next";
    if (sound?.play) sound.play("pop");
  }

  prevBtn?.addEventListener("click", () => {
    if (index > 0) {
      index--;
      render();
    }
  });

  fwdBtn?.addEventListener("click", () => {
    if (index < 2) {
      index++;
      fireworks?.burst();
      render();
    } else {
      onComplete?.();
    }
  });

  return {
    start(_data, analysis) {
      currentAnalysis = analysis;
      index = 0;
      revealed = false;
      render();
    },
    stop() {
      currentAnalysis = null;
    },
  };
}