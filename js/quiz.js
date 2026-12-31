export const THEMES = {
  Marigold:      ["#0b1026", "#FDE802", "#FF901B", "#FC5E01", "#07F985"],
  "Vivid Night": ["#0d0514", "#34FE4F", "#D1FE49", "#FAB23F", "#FF1F4F", "#BE0357"],
  Lotus:         ["#140d04", "#FFD700", "#D4AF37", "#B46A3C", "#DAA520", "#B8860B"],
  Monsoon:       ["#06141a", "#CCFF00", "#7FFF00", "#39FF14", "#0FF0FC", "#1F51FF"],
  Firework:      ["#14062b", "#ff007f", "#ffea00"],
  Neon:          ["#05071a", "#00f0ff", "#c77dff"],
};

const MOOD_CARDS = [
  { value: "Mountains", emoji: "🏔️", sub: "Quiet & high", bg: "linear-gradient(135deg, #0b2239, #1f51ff)" },
  { value: "Beach", emoji: "🌊", sub: "Warm & fluid", bg: "linear-gradient(135deg, #fc5e01, #ff901b, #fde802)" },
  { value: "Neon City", emoji: "⚡", sub: "Fast & electric", bg: "linear-gradient(135deg, #3c096c, #7b2cbf, #00f0ff)" },
  { value: "Countryside", emoji: "🌿", sub: "Golden & calm", bg: "linear-gradient(135deg, #3e2723, #b46a3c, #d4af37)" },
];

export const QUESTIONS = [
  { key: "name", q: "First, what should we call you?", max: 20, placeholder: "Your first name" },
  { key: "destination", q: "Pick your 2027 escape", moods: MOOD_CARDS },
  { key: "pace", q: "2026 moved like a...", options: ["Sprint", "Rollercoaster", "Slow Burn", "Steady Climb"] },
  { key: "sunday", q: "A Sunday well spent is...", options: ["Building or creating", "Out with people", "Solo recharge", "Trying something new"] },
  { key: "fuel", q: "What secretly fueled you most?", options: ["Ambition", "Connection", "Freedom", "Stability"] },
  { key: "highlight", q: "One honest highlight from 2026", max: 70, placeholder: "Even something tiny counts..." },
  { key: "wish", q: "One vague wish for 2027", max: 70, placeholder: "e.g., bold moves, peace, travel..." },
];

const STORAGE_KEY = "wrapped2026_v3";

export function loadAnswers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export function saveAnswers(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function clearAnswers() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function applyTheme(themeName) {
  const [bg, a, b] = THEMES[themeName] || THEMES.Marigold;
  const s = document.documentElement.style;
  s.setProperty("--bg", bg);
  s.setProperty("--a", a);
  s.setProperty("--b", b);
}

export function createQuiz({ data, onBackHome, onFinish }) {
  const form = document.getElementById("step");
  const qEl = document.getElementById("q");
  const fieldEl = document.getElementById("field");
  const errEl = document.getElementById("err");
  const fillEl = document.getElementById("fill");
  const backBtn = document.getElementById("back");
  const nextBtn = document.getElementById("next");

  let step = 0;

  function renderStep() {
    const item = QUESTIONS[step];
    if (qEl) qEl.textContent = item.q;
    if (errEl) errEl.textContent = "";
    if (fillEl) fillEl.style.width = ((step + 1) / QUESTIONS.length) * 100 + "%";
    if (nextBtn) nextBtn.textContent = step === QUESTIONS.length - 1 ? "Decode My 2026 ✨" : "Next";
    if (!fieldEl) return;

    fieldEl.innerHTML = "";

    if (item.moods) {
      const grid = document.createElement("div");
      grid.className = "mood-grid";
      item.moods.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mood-card";
        btn.style.background = m.bg;
        btn.setAttribute("aria-pressed", String(data[item.key] === m.value));
        btn.innerHTML = `
          <span class="mood-emoji">${m.emoji}</span>
          <span class="mood-title">${m.value}</span>
          <span class="mood-sub">${m.sub}</span>
        `;
        btn.onclick = () => {
          data[item.key] = m.value;
          saveAnswers(data);
          [...grid.children].forEach((c) => c.setAttribute("aria-pressed", String(c === btn)));
        };
        grid.append(btn);
      });
      fieldEl.append(grid);
    } else if (item.options) {
      const list = document.createElement("div");
      list.className = "choices";
      for (const option of item.options) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = option;
        btn.setAttribute("aria-pressed", String(data[item.key] === option));
        btn.onclick = () => {
          data[item.key] = option;
          saveAnswers(data);
          [...list.children].forEach((c) => c.setAttribute("aria-pressed", String(c === btn)));
        };
        list.append(btn);
      }
      fieldEl.append(list);
    } else {
      const input = document.createElement("input");
      input.id = "answer";
      input.maxLength = item.max || 70;
      input.placeholder = item.placeholder || "";
      input.value = data[item.key] || "";
      input.setAttribute("aria-labelledby", "q");
      input.oninput = () => {
        data[item.key] = input.value;
        saveAnswers(data);
      };
      fieldEl.append(input);
      input.focus();
    }
  }

  backBtn?.addEventListener("click", () => {
    if (step === 0) onBackHome();
    else {
      step--;
      renderStep();
    }
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const key = QUESTIONS[step].key;
    data[key] = String(data[key] || "").trim();
    if (!data[key]) {
      if (errEl) errEl.textContent = "Pick or type an answer to continue.";
      return;
    }
    saveAnswers(data);
    if (++step < QUESTIONS.length) renderStep();
    else onFinish();
  });

  return {
    start() {
      step = 0;
      renderStep();
    },
  };
}