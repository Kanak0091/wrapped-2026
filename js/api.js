export async function fetchCardCount() {
  try {
    const res = await fetch("/api/stats");
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.cardsCreated === "number" ? data.cardsCreated : null;
  } catch {
    return null;
  }
}

export async function incrementCardCount() {
  try {
    const res = await fetch("/api/stats", { method: "POST" });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.cardsCreated === "number" ? data.cardsCreated : null;
  } catch {
    return null;
  }
}

export async function fetchWishes() {
  try {
    const res = await fetch("/api/wishes");
    if (!res.ok) return { ok: false, wishes: [] };
    const data = await res.json();
    return { ok: true, wishes: Array.isArray(data.wishes) ? data.wishes : [] };
  } catch {
    return { ok: false, wishes: [] };
  }
}

export async function postWish(message, vibe) {
  try {
    const res = await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, vibe }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: "Network error — backend offline." } };
  }
}