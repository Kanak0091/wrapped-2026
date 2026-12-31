export const THEMES = {
  Marigold:      ["#0b1026", "#FDE802", "#FF901B", "#FC5E01", "#07F985"],
  "Vivid Night": ["#0d0514", "#34FE4F", "#D1FE49", "#FAB23F", "#FF1F4F", "#BE0357"],
  Lotus:         ["#140d04", "#FFD700", "#D4AF37", "#B46A3C", "#DAA520", "#B8860B"],
  Monsoon:       ["#06141a", "#CCFF00", "#7FFF00", "#39FF14", "#0FF0FC", "#1F51FF"],
  Firework:      ["#14062b", "#ff007f", "#ffea00"],
  Neon:          ["#05071a", "#00f0ff", "#c77dff"],
};

export const QUESTIONS = [
  { key: "name", q: "First, what should we call you?", max: 20, placeholder: "Your first name" },
  {
    key: "destination",
    q: "Pick your 2027 escape",
    options: ["Mountains", "Beach", "Neon City", "Countryside"],
  },
  {
    key: "pace",
    q: "2026 moved like a...",
    options: ["Sprint", "Rollercoaster", "Slow Burn", "Steady Climb"],
  },
  {
    key: "sunday",
    q: "A Sunday well spent is...",
    options: ["Building or creating", "Out with people", "Solo recharge", "Trying something new"],
  },
  {
    key: "fuel",
    q: "What secretly fueled you most?",
    options: ["Ambition", "Connection", "Freedom", "Stability"],
  },
  {
    key: "highlight",
    q: "One honest highlight from 2026",
    max: 90,
    placeholder: "Even something tiny counts...",
  },
  {
    key: "wish",
    q: "One vague wish for 2027",
    max: 90,
    placeholder: "e.g., more peace, bold moves, travel...",
  },
];

const STORAGE_KEY = "wrapped2026_v2";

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

    if (item.options) {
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
      input.maxLength = item.max || 90;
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