export async function fetchCardCount() {
  try {
    const res = await fetch("/api/stats");
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.count === "number" ? data.count : null;
  } catch {
    return null;
  }
}

export async function incrementCardCount() {
  try {
    const res = await fetch("/api/stats", { method: "POST" });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.count === "number" ? data.count : null;
  } catch {
    return null;
  }
}

export async function fetchWishes() {
  try {
    const res = await fetch("/api/wishes");
    if (!res.ok) return { wishes: [] };
    return await res.json();
  } catch {
    return { wishes: [] };
  }
}

export async function postWish(message, theme) {
  try {
    const res = await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, theme }),
    });
    const data = await res.json();
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: "Network error" } };
  }
}

export async function analyzeWrapped(answers) {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers),
  });
  if (!res.ok) throw new Error("Failed to analyze");
  return await res.json();
}