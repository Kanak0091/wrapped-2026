// Safely talk to the Vercel serverless backend.
// If the backend is offline or unreachable, functions fail gracefully.

async function safeFetch(url, options = {}) {
    try {
        const res = await fetch(url, {
            headers: {"Content-Type": "application/json"},
            ...options,
        });
        const data = await res.json().catch(() => ({}));
        return {ok : res.ok, status: res.status, data};
    } catch {
        return {ok : false, status: 0, data: {error: "Offline or unreachable"}};
    }
}

export async function fetchCardCount(){
    const result = await safeFetch("/api/stats");
    if (result.ok && result.data.cardsCreated === "number"){
        return result.data.cardsCreated;
    }
    return null;
}

export async function incrementCardCount() {
    const result = await safeFetch("/api/stats", { method: "POST" });
    if (result.ok && typeof result.data.cardsCreated === "number"){
        return result.data.cardsCreated;
    }
    return null;
}

export async function fetchWishes() {
    const result = await safeFetch("/api/wishes");
    if (result.ok && Array.isArray(result.data.wishes)){
        return { ok: true, wishes: result.data.wishes };
    }
    return { ok: false, wishes: [] };
}

export async function postWishes(message, vibe) {
    return safeFetch("/api/wishes", {
        method: "POST",
        body: JSON.stringify({message, vibe}),
    });
}