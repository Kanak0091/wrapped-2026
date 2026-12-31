export function createSlideDeck({ fireworks, sound, onComplete }) {
  const slideEl = document.getElementById("slide");
  const barsEl = document.getElementById("bars");
  const prevBtn = document.getElementById("prev");
  const fwdBtn = document.getElementById("fwd");

  let slides = [];
  let index = 0;

  function buildSlides(data, analysis) {
    return [
      {
        eyebrow: "2026 DECODED",
        title: `${analysis.icon} ${analysis.archetype}`,
        body: analysis.tagline,
        accent: `Energy Index: ${analysis.energyScore}/100`,
      },
      {
        eyebrow: "BETWEEN THE LINES",
        title: "What your vibe revealed",
        body: analysis.insight,
        accent: `Core Fuel: ${analysis.focusPillar}`,
      },
      {
        eyebrow: "2027 PREDICTION",
        title: "Your plot twist ahead",
        body: analysis.prediction,
        accent: analysis.mantra,
      },
    ];
  }

  function render() {
    if (!slideEl || !slides.length) return;
    const s = slides[index];
    slideEl.innerHTML = `
      <div class="pill" style="display:inline-block;margin-bottom:14px;">${s.eyebrow}</div>
      <h2 style="font-size:2.1rem;margin-bottom:14px;">${s.title}</h2>
      <p class="lead" style="font-size:1.1rem;line-height:1.6;">${s.body}</p>
      <div style="margin-top:20px;font-weight:800;color:var(--a);letter-spacing:0.04em;">${s.accent}</div>
    `;

    if (barsEl) {
      barsEl.innerHTML = "";
      slides.forEach((_, i) => {
        const bar = document.createElement("i");
        const fill = document.createElement("span");
        fill.style.transform = i <= index ? "scaleX(1)" : "scaleX(0)";
        bar.append(fill);
        barsEl.append(bar);
      });
    }

    if (fwdBtn) fwdBtn.textContent = index === slides.length - 1 ? "See My Vision Card" : "Next";
    if (sound?.play) sound.play("pop");
  }

  prevBtn?.addEventListener("click", () => {
    if (index > 0) {
      index--;
      render();
    }
  });

  fwdBtn?.addEventListener("click", () => {
    if (index < slides.length - 1) {
      index++;
      fireworks?.burst();
      render();
    } else {
      onComplete?.();
    }
  });

  return {
    start(data, analysis) {
      slides = buildSlides(data, analysis);
      index = 0;
      render();
    },
    stop() {
      slides = [];
    },
  };
}