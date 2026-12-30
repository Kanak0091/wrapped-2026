export const THEMES = {
  Marigold:      ["#0b1026", "#FDE802", "#FF901B", "#FC5E01", "#07F985"],
  "Vivid Night": ["#0d0514", "#34FE4F", "#D1FE49", "#FAB23F", "#FF1F4F", "#BE0357"],
  Lotus:         ["#140d04", "#FFD700", "#D4AF37", "#B46A3C", "#DAA520", "#B8860B"],
  Monsoon:       ["#06141a", "#CCFF00", "#7FFF00", "#39FF14", "#0FF0FC", "#1F51FF"],
  Firework:      ["#14062b", "#ff007f", "#ffea00"],
  Neon:          ["#05071a", "#00f0ff", "#c77dff"],
};

export const QUESTIONS = [
  { key: "name",       q: "What should we call you?", max: 20 },
  { key: "theme",      q: "Pick your colour mood" },
  { key: "word",       q: "Your 2026 in one word", max: 16 },
  { key: "courage",    q: "How brave were you in 2026?", range: true },
  { key: "creativity", q: "How creative did you get?", range: true },
  { key: "growth",     q: "How much did you grow?", range: true },
  { key: "joy_score",  q: "How much fun did you have?", range: true },
  { key: "season",     q: "2026 felt like", options: ["A fresh start", "A rollercoaster", "A slow bloom", "A level up"] },
  { key: "win",        q: "Your biggest win of 2026", max: 70 },
  { key: "learn",      q: "Something new you learned", max: 70 },
  { key: "joy",        q: "The song, show or thing you kept going back to", max: 50 },
  { key: "thanks",     q: "Who made your year better?", max: 40 },
  { key: "goal1",      q: "2027 goal number one", max: 50 },
  { key: "goal2",      q: "2027 goal number two", max: 50 },
  { key: "goal3",      q: "2027 goal number three", max: 50 },
];

export const STATS = [
  ["Courage", "courage"],
  ["Creativity", "creativity"],
  ["Growth", "growth"],
  ["Joy", "joy_score"],
];

export const TYPES = {
  courage:    ["The Trailblazer", "🔥", "You moved first and figured it out on the way."],
  creativity: ["The Creator", "🎨", "You made things that did not exist before."],
  growth:     ["The Bloomer", "🌱", "You are not the person who started the year."],
  joy_score:  ["The Sunbeam", "☀️", "You found the good bits and held on."],
};

const STORAGE_KEY = "wrapped2026";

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

export function getTopKey(data) {
  return STATS.map((s) => s[1]).sort((x, y) => Number(data[y] || 0) - Number(data[x] || 0))[0];
}

export function getTotalScore(data) {
  return Math.round(STATS.reduce((sum, [, k]) => sum + Number(data[k] || 0), 0) * 2.5);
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
    if (nextBtn) nextBtn.textContent = step === QUESTIONS.length - 1 ? "Show my Wrapped" : "Next";
    if (!fieldEl) return;

    fieldEl.innerHTML = "";

    if (item.key === "theme") {
      data.theme ||= "Marigold";
      const grid = document.createElement("div");
      grid.className = "themes";
      for (const [name, colors] of Object.entries(THEMES)) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = name;
        const swatch = colors.slice(1).join(", ");
        btn.style.background = `linear-gradient(135deg, ${swatch})`;
        btn.setAttribute("aria-pressed", String(data.theme === name));
        btn.onclick = () => {
          data.theme = name;
          applyTheme(name);
          saveAnswers(data);
          [...grid.children].forEach((c) => c.setAttribute("aria-pressed", String(c === btn)));
        };
        grid.append(btn);
      }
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
    } else if (item.range) {
      data[item.key] ||= "7";
      const out = document.createElement("output");
      out.textContent = String(+data[item.key]);
      const range = document.createElement("input");
      range.type = "range";
      range.min = "1";
      range.max = "10";
      range.value = String(+data[item.key]);
      range.setAttribute("aria-labelledby", "q");
      range.oninput = (e) => {
        data[item.key] = e.target.value;
        out.textContent = e.target.value;
        saveAnswers(data);
      };
      fieldEl.append(out, range);
    } else {
      const input = document.createElement("input");
      input.id = "answer";
      input.maxLength = item.max || 70;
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
      if (errEl) errEl.textContent = "Type or pick an answer to continue.";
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