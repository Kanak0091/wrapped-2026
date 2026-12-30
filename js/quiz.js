const STORAGE_KEY = "wrapped_2026_answers_v1";

export const QUIZ_QUESTIONS = [
    {
        id: "vibe",
        type: "choice",
        question: "Which word best describes your 2026?",
        options: ["Builder", "Dreamer", "Explorer", "Glow-Up", "Surviver", "Connector"],
    },
    {
        id: "energy",
        type: "slider",
        question: "Rate your overall 2026 energy (1-10)",
        min: 1,
        max: 10,
        defaultValue: 7,
    },
    {
        id: "growth",
        type: "slider",
        question: "How much did you grow this year? (1-10)",
        min: 1,
        max: 10,
        defaultValue: 8,
    },
    {
        id: "highlight",
        type: "text",
        question: "What was your proudest moment of 2026?",
        placeholder: "e.g., Built my first web app, made great friends...",
        maxlength: 80,
    },
    {
        id: "focus2027",
        type: "choice",
        question: "What is your #1 focus for 2027?",
        options: ["Career & Skills", "Health & Peace", "Big Adventure", "Creative Projects", "Friendships"]
    },
    {
        id: "goal2027",
        type: "text",
        question: "Write one bold intention for 2027:",
        placeholder: "e.g., Ship 3 real projects and stay consistent",
        maxlength: 80,
    },
];

export function loadAnswers(){
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return 
        {};
    }
}

export function saveAnswers(answers) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
        // Ignore storage quota / privacy mode errors
    }
}

export function clearAnswers() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Ignore
    }
}

export function computeSummary(answers) {
    const energy = Number(answers.energy) || 7;
    const growth = Number(answers.growth) || 8;
    const rawScore = Math.round(((energy + growth) / 20) * 100);
    const yearScore = Math.max(10, Math.min(100, rawScore));

    const vibe = answers.vibe || "Dreamer";
    const archetypes = {

    };

    const personality = archetypes[vibe] || archetypes.Dreamer;

    return {
        vibe,
        energy,
        growth,
        yearScore,
        personalityTitle: personality.title,
        personalityTagline: personality.tagline,
        highlight: answers.highlight || "Kept showing up and moving forward",
        focus2027: answers.focus2027 || "Career & Skills",
        goal2027: answers.goal2027 || "Make 2027 my most intentional year yet"
    };
}