import { STATS, TYPES, getTopKey, getTotalScore } from "./quiz.js";
import { isReducedMotion } from "./effects.js";

const esc = (t) => String(t || "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const letters = (t) => {
  const s = String(t || "");
  return `<div class="big" style="${s.length > 9 ? "font-size:2.5rem" : ""}">${s
    .split(" ")
    .map(
      (w) =>
        `<span style="white-space:nowrap">${[...w]
          .map((c) => `<span class="ch">${esc(c)}</span>`)
          .join("")}</span>`
    )
    .join(" ")}</div>`;
};

export function createSlideDeck({ fireworks, sound, onComplete }) {
  const barsEl = document.getElementById("bars");
  const slideEl = document.getElementById("slide");
  const prevBtn = document.getElementById("prev");
  const fwdBtn = document.getElementById("fwd");

  let slides = [];
  let index = 0;
  let player = null;

  function animate(el, frames, ms = 450) {
    if (!isReducedMotion() && el) {
      el.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  }

  function renderSlide() {
    if (!slideEl || !barsEl) return;
    player?.cancel();
    slideEl.innerHTML = slides[index];
    if (sound) sound.play("slide");

    animate(
      slideEl,
      [
        { opacity: 0, transform: "perspective(900px) rotateY(75deg) scale(.7)" },
        { opacity: 1, transform: "none" },
      ],
      800
    );

    [...slideEl.children].forEach((el, i) => {
      if (!isReducedMotion()) {
        el.animate(
          [
            { opacity: 0, translate: "0 50px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 600, delay: i * 130, fill: "backwards" }
        );
      }
    });

    slideEl.querySelectorAll(".ch").forEach((el, i) => {
      animate(
        el,
        [
          { transform: "translateY(-80px) rotate(-40deg) scale(2)" },
          { transform: "none" },
        ],
        500 + i * 90
      );
    });

    slideEl.querySelectorAll(".stat i").forEach((el, i) => {
      animate(el, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 900 + i * 250);
    });

    const counter = slideEl.querySelector("[data-count]");
    if (counter) {
      const start = performance.now();
      const targetVal = Number(counter.dataset.count) || 0;
      const count = (now) => {
        const t = Math.min(1, (now - start) / 1600);
        counter.textContent = String(Math.round(targetVal * (1 - (1 - t) ** 3)));
        if (t < 1) requestAnimationFrame(count);
      };
      requestAnimationFrame(count);
    }

    if (fireworks) {
      fireworks.burst();
      setTimeout(() => fireworks.burst(), 350);
    }

    const bars = [...barsEl.querySelectorAll("span")];
    bars.forEach((bar, i) => {
      bar.getAnimations().forEach((a) => a.cancel());
      bar.style.transform = `scaleX(${i < index ? 1 : 0})`;
    });

    if (fwdBtn) fwdBtn.textContent = index === slides.length - 1 ? "See my card" : "Next";

    if (isReducedMotion()) {
      if (bars[index]) bars[index].style.transform = "none";
      return;
    }

    if (bars[index]) {
      player = bars[index].animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: 6000,
        fill: "forwards",
      });
      if (index < slides.length - 1) {
        player.onfinish = () => move(1);
      }
    }
  }

  function move(n) {
    if (index + n >= slides.length) {
      player?.cancel();
      onComplete();
      return;
    }
    index = Math.max(0, index + n);
    renderSlide();
  }

  fwdBtn?.addEventListener("click", () => move(1));
  prevBtn?.addEventListener("click", () => move(-1));

  slideEl?.addEventListener("click", (e) => {
    move(e.offsetX < slideEl.clientWidth / 3 && e.target === slideEl ? -1 : 1);
  });
  slideEl?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "Enter") move(1);
    if (e.key === "ArrowLeft") move(-1);
  });
  slideEl?.addEventListener("pointermove", (e) => {
    const r = slideEl.getBoundingClientRect();
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
    const rx = (0.5 - (e.clientY - r.top) / r.height) * 10;
    slideEl.style.transform = `perspective(900px) rotateY(${ry}deg) rotateX(${rx}deg)`;
  });
  slideEl?.addEventListener("pointerleave", () => {
    slideEl.style.transform = "";
  });

  return {
    start(data) {
      const [type, icon, line] = TYPES[getTopKey(data)];
      slides = [
        `<p>Hey ${esc(data.name)}, this was</p>${letters("2026")}<p>${esc(data.season)}.</p>`,
        `<p>One word said it all</p><div class="echo">${esc(data.word)} ${esc(data.word)}</div>${letters(data.word)}<div class="echo">${esc(data.word)} ${esc(data.word)}</div>`,
        `<p>Your year score</p><div class="big" data-count="${getTotalScore(data)}">0</div>` +
          STATS.map(
            ([label, k]) =>
              `<div class="stat">${label} ${+data[k]}/10<div><i style="width:${+data[k] * 10}%"></i></div></div>`
          ).join(""),
        `<p>Your 2026 personality</p><div class="orb">${icon}</div>${letters(type)}<p>${line}</p>`,
        `<div class="big">Highlights</div>
         <div class="sticker s1"><span class="orb">🏆</span><div><small>Biggest win</small>${esc(data.win)}</div></div>
         <div class="sticker s2"><span class="orb">🚀</span><div><small>New skill</small>${esc(data.learn)}</div></div>
         <div class="sticker s3"><span class="disc"></span><div><small>On repeat</small>${esc(data.joy)}</div></div>`,
        `<p>A thank-you goes to</p>${letters(data.thanks)}<div class="orb">💛</div>`,
        `<p>Now entering</p>${letters("2027")}<p>Your vision card is ready.</p>`,
      ];
      if (barsEl) barsEl.innerHTML = "<i><span></span></i>".repeat(slides.length);
      index = 0;
      renderSlide();
    },
    stop() {
      player?.cancel();
    },
  };
}