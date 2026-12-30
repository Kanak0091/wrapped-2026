import { fetchCardCount, incrementCardCount, fetchWishes, postWish } from "./api.js";
import {
  createSoundManager,
  createFireworks,
  createInteractiveSky,
  startCountdown,
  isReducedMotion,
} from "./effects.js";
import {
  THEMES,
  loadAnswers,
  clearAnswers,
  applyTheme,
  createQuiz,
} from "./quiz.js";
import { createSlideDeck } from "./slides.js";
import { drawVisionCard, downloadCanvas } from "./card.js";
import { wireShareButtons } from "./share.js";

const $ = (id) => document.getElementById(id);

const SECTIONS = ["home", "quiz", "wrapped", "card", "wishes"];
const data = loadAnswers();
let cardFile = null;

function show(id) {
  SECTIONS.forEach((s) => $(s)?.classList.toggle("hidden", s !== id));
  const el = $(id);
  if (el && !isReducedMotion()) {
    el.animate(
      [
        { opacity: 0, transform: "translateY(20px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
  }
}

// 1. Apply saved theme
applyTheme(data.theme);

// 2. Initialize audio, fireworks, and interactive sky background
const sound = createSoundManager($("sound-toggle"));
const fireworks = createFireworks($("fx"), sound);
createInteractiveSky(
  $("sky"),
  () => (THEMES[data.theme] || THEMES.Marigold)[1],
  fireworks
);

// 3. Start live 2027 countdown + world cities clock
startCountdown({
  daysEl: $("days"),
  hoursEl: $("hours"),
  minsEl: $("mins"),
  secsEl: $("secs"),
  citiesEl: $("cities"),
  onMidnight: () => fireworks.celebrate(),
});

// 4. Load live card counter from /api/stats
const countPill = $("card-count");
async function refreshCardCount() {
  if (!countPill) return;
  const count = await fetchCardCount();
  countPill.textContent =
    typeof count === "number"
      ? `✨ ${count.toLocaleString()} cards created`
      : "✨ 2026 Wrapped";
}
refreshCardCount();

// 5. Quiz & Slide Deck
const cv = $("cv");

async function openCard() {
  show("card");
  fireworks.celebrate();
  cardFile = await drawVisionCard(cv, data);

  // Clear saved browser storage so the next visit starts completely fresh
  clearAnswers();

  const newCount = await incrementCardCount();
  if (typeof newCount === "number" && countPill) {
    countPill.textContent = `✨ ${newCount.toLocaleString()} cards created`;
  }
}

const deck = createSlideDeck({
  fireworks,
  sound,
  onComplete: openCard,
});

const quiz = createQuiz({
  data,
  onBackHome: () => show("home"),
  onFinish: () => {
    show("wrapped");
    deck.start(data);
  },
});

// 6. Home & Card buttons
$("start")?.addEventListener("click", () => {
  show("quiz");
  quiz.start();
});

$("reset")?.addEventListener("click", () => {
  Object.keys(data).forEach((k) => delete data[k]);
  clearAnswers();
  applyTheme("Marigold");
  const btn = $("reset");
  if (btn) btn.textContent = "Answers cleared!";
});

$("save")?.addEventListener("click", () => downloadCanvas(cv));
$("again")?.addEventListener("click", () => {
  show("quiz");
  quiz.start();
});

wireShareButtons({
  sharesEl: $("shares"),
  noteEl: $("note"),
  getCardFile: () => cardFile,
  onDownload: () => downloadCanvas(cv),
});

// 7. 2027 Wish Wall
const wishListEl = $("wish-list");
const wishForm = $("wish-form");
const wishInput = $("wish-input");
const wishStatus = $("wish-status");

function renderWishes(wishes) {
  if (!wishListEl) return;
  if (!wishes.length) {
    wishListEl.innerHTML = `<div class="wish-item">No wishes yet — be the first!</div>`;
    return;
  }
  wishListEl.innerHTML = "";
  wishes.forEach((w) => {
    const item = document.createElement("div");
    item.className = "wish-item";
    item.textContent = w.message || w.text || String(w);
    wishListEl.append(item);
  });
}

async function openWishes() {
  show("wishes");
  if (wishListEl) wishListEl.innerHTML = `<div class="wish-item">Loading wishes...</div>`;
  const res = await fetchWishes();
  renderWishes(res.wishes || []);
}

$("open-wishes")?.addEventListener("click", openWishes);
$("to-wishes")?.addEventListener("click", () => {
  deck.stop();
  openWishes();
});
$("wishes-back")?.addEventListener("click", () => show("home"));

wishForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = (wishInput?.value || "").trim();
  if (!msg) {
    if (wishStatus) wishStatus.textContent = "Write a wish first!";
    return;
  }
  if (wishStatus) wishStatus.textContent = "Posting...";
  const res = await postWish(msg, data.theme || "Marigold");
  if (res.ok) {
    if (wishInput) wishInput.value = "";
    if (wishStatus) wishStatus.textContent = "Wish posted! ✨";
    fireworks.burst();
    const updated = await fetchWishes();
    renderWishes(updated.wishes || []);
  } else if (wishStatus) {
    wishStatus.textContent = res.data?.error || "Could not post wish right now.";
  }
});