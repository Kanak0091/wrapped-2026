import { fetchCardCount, incrementCardCount, fetchWishes, postWish } from "./api.js";
import { QUIZ_QUESTIONS, loadAnswers, saveAnswers, clearAnswers, computeSummary } from "./quiz.js";
import { startStoryDeck, escapeHtml } from "./slides.js";
import { renderVisionCard, downloadVisionCard } from "./card.js";
import { buildShareButtons, nativeShareCard } from "./share.js";
import { createSoundManager, createFireworks, startCountdown } from "./effects.js";

const views = {
  landing: document.getElementById("view-landing"),
  quiz: document.getElementById("view-quiz"),
  slides: document.getElementById("view-slides"),
  card: document.getElementById("view-card"),
  wishes: document.getElementById("view-wishes"),
};

const cardCountEl = document.getElementById("live-card-count");
const sound = createSoundManager(document.getElementById("sound-toggle"));
const fx = createFireworks(document.getElementById("fx-canvas"), sound);

let answers = loadAnswers();
let stepIndex = 0;
let currentSummary = null;
let deck = null;
let wishTimer = null;

function showView(name) {
  Object.values(views).forEach((v) => v.classList.remove("active"));
  views[name].classList.add("active");
  if (name !== "slides" && deck) {
    deck.stop();
    deck = null;
  }
  if (name !== "wishes" && wishTimer) {
    clearInterval(wishTimer);
    wishTimer = null;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// 1. Live Card Count
async function refreshCardCount() {
  const count = await fetchCardCount();
  cardCountEl.textContent = count !== null ? `✨ ${count.toLocaleString()} cards` : "✨ Offline mode";
}

// 2. Countdown + Midnight Celebration (?demo supported)
const midnightBanner = document.getElementById("midnight-banner");
startCountdown({
  daysEl: document.getElementById("cd-days"),
  hoursEl: document.getElementById("cd-hours"),
  minsEl: document.getElementById("cd-mins"),
  secsEl: document.getElementById("cd-secs"),
  onMidnight: () => {
    midnightBanner.hidden = false;
    fx.celebrate();
  },
});
document.getElementById("btn-close-midnight").addEventListener("click", () => {
  midnightBanner.hidden = true;
  fx.celebrate();
});

// 3. Quiz rendering
const quizStepLabel = document.getElementById("quiz-step-label");
const quizQuestionEl = document.getElementById("quiz-question");
const quizInputArea = document.getElementById("quiz-input-area");
const quizProgress = document.getElementById("quiz-progress");
const btnQuizBack = document.getElementById("btn-quiz-back");
const btnQuizNext = document.getElementById("btn-quiz-next");

function renderQuizStep() {
  const q = QUIZ_QUESTIONS[stepIndex];
  quizStepLabel.textContent = `Question ${stepIndex + 1} of ${QUIZ_QUESTIONS.length}`;
  quizQuestionEl.textContent = q.question;
  quizProgress.style.width = `${((stepIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`;
  btnQuizBack.style.visibility = stepIndex === 0 ? "hidden" : "visible";
  btnQuizNext.textContent = stepIndex === QUIZ_QUESTIONS.length - 1 ? "Reveal My 2026 Wrapped ✨" : "Next →";

  quizInputArea.innerHTML = "";

  if (q.type === "choice") {
    const grid = document.createElement("div");
    grid.className = "choice-grid";
    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `choice-btn${answers[q.id] === opt ? " selected" : ""}`;
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        answers[q.id] = opt;
        saveAnswers(answers);
        renderQuizStep();
      });
      grid.appendChild(btn);
    });
    quizInputArea.appendChild(grid);
  } else if (q.type === "slider") {
    const val = answers[q.id] ?? q.defaultValue;
    answers[q.id] = val;
    saveAnswers(answers);
    quizInputArea.innerHTML = `
      <div class="slider-wrap">
        <input id="q-slider" type="range" min="${q.min}" max="${q.max}" value="${val}" />
        <span id="q-slider-val" class="slider-value">${val}</span>
      </div>
    `;
    const slider = document.getElementById("q-slider");
    const out = document.getElementById("q-slider-val");
    slider.addEventListener("input", () => {
      out.textContent = slider.value;
      answers[q.id] = Number(slider.value);
      saveAnswers(answers);
    });
  } else if (q.type === "text") {
    const input = document.createElement("input");
    input.type = "text";
    input.className = "quiz-text";
    input.maxLength = q.maxLength;
    input.placeholder = q.placeholder;
    input.value = answers[q.id] || "";
    input.addEventListener("input", () => {
      answers[q.id] = input.value;
      saveAnswers(answers);
    });
    quizInputArea.appendChild(input);
  }
}

document.getElementById("btn-start").addEventListener("click", () => {
  stepIndex = 0;
  renderQuizStep();
  showView("quiz");
});

btnQuizBack.addEventListener("click", () => {
  if (stepIndex > 0) {
    stepIndex -= 1;
    renderQuizStep();
  }
});

btnQuizNext.addEventListener("click", () => {
  if (stepIndex < QUIZ_QUESTIONS.length - 1) {
    stepIndex += 1;
    renderQuizStep();
  } else {
    currentSummary = computeSummary(answers);
    showView("slides");
    deck = startStoryDeck({
      stageEl: document.getElementById("story-stage"),
      barsEl: document.getElementById("story-bars"),
      summary: currentSummary,
      onSound: (t) => sound.play(t),
    });
  }
});

// 4. Story deck navigation (buttons + keyboard)
document.getElementById("btn-slide-prev").addEventListener("click", () => deck && deck.prev());
document.getElementById("btn-slide-next").addEventListener("click", () => deck && deck.next());
window.addEventListener("keydown", (e) => {
  if (!views.slides.classList.contains("active") || !deck) return;
  if (e.key === "ArrowRight") deck.next();
  if (e.key === "ArrowLeft") deck.prev();
});

// 5. Vision Card + Share + Optional Wish Post
const visionCanvas = document.getElementById("vision-canvas");
const shareFeedback = document.getElementById("share-feedback");

document.getElementById("btn-to-card").addEventListener("click", async () => {
  if (!currentSummary) currentSummary = computeSummary(answers);
  renderVisionCard(visionCanvas, currentSummary);
  buildShareButtons({
    gridEl: document.getElementById("share-grid"),
    feedbackEl: shareFeedback,
    canvas: visionCanvas,
    summary: currentSummary,
  });
  showView("card");
  fx.celebrate();

  const updated = await incrementCardCount();
  if (updated !== null) cardCountEl.textContent = `✨ ${updated.toLocaleString()} cards`;
});

document.getElementById("btn-download-card").addEventListener("click", () => {
  downloadVisionCard(visionCanvas);
  shareFeedback.textContent = "Saved 2027-vision-card.png (1080×1920)!";
});

document.getElementById("btn-native-share").addEventListener("click", () => {
  if (currentSummary) nativeShareCard(visionCanvas, currentSummary, shareFeedback);
});

document.getElementById("btn-restart").addEventListener("click", () => {
  clearAnswers();
  answers = {};
  stepIndex = 0;
  renderQuizStep();
  showView("quiz");
});

const wishInput = document.getElementById("wish-input");
const wishCharCount = document.getElementById("wish-char-count");
const wishStatus = document.getElementById("wish-status");

wishInput.addEventListener("input", () => {
  wishCharCount.textContent = `${wishInput.value.length}/160`;
});

document.getElementById("wish-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = wishInput.value.trim();
  if (!msg) {
    wishStatus.textContent = "Write a short wish first!";
    return;
  }
  wishStatus.textContent = "Posting wish...";
  const vibe = currentSummary ? currentSummary.vibe : "Dreamer";
  const res = await postWish(msg, vibe);
  if (res.ok) {
    wishInput.value = "";
    wishCharCount.textContent = "0/160";
    wishStatus.textContent = "Posted to the 2027 Wish Wall! ✨";
  } else {
    wishStatus.textContent = res.data.error || "Could not post right now (backend offline).";
  }
});

// 6. Public Wish Wall (with auto-refresh every 20s)
const wishWallList = document.getElementById("wish-wall-list");

async function loadWishWall() {
  const { ok, wishes } = await fetchWishes();
  if (!ok) {
    wishWallList.innerHTML = `<p class="muted">Wish Wall is offline right now. Your quiz and Vision Card still work!</p>`;
    return;
  }
  if (wishes.length === 0) {
    wishWallList.innerHTML = `<p class="muted">No wishes yet — be the first to post one for 2027!</p>`;
    return;
  }
  wishWallList.innerHTML = wishes
    .map(
      (w) => `
      <article class="wish-card">
        <span class="wish-vibe">${escapeHtml(w.vibe)}</span>
        <p class="wish-msg">${escapeHtml(w.message)}</p>
        <span class="wish-time">${new Date(w.created_at).toLocaleDateString()}</span>
      </article>
    `
    )
    .join("");
}

document.getElementById("btn-open-wishes").addEventListener("click", () => {
  showView("wishes");
  loadWishWall();
  wishTimer = setInterval(loadWishWall, 20000);
});

document.getElementById("btn-wishes-back").addEventListener("click", () => showView("landing"));

// Initial load
refreshCardCount();