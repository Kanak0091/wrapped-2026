import { downloadVisionCard } from "./card.js";

function canvasToFile(canvas, filename = "2027-vision-card.png") {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve(null);
      resolve(new File([blob], filename, { type: "image/png" }));
    }, "image/png");
  });
}

function getShareText(summary) {
  return `My 2026 Wrapped Score: ${summary.yearScore}/100! My 2027 Archetype is "${summary.personalityTitle}". Make your 2027 Vision Card here: ${window.location.href}`;
}

export async function nativeShareCard(canvas, summary, feedbackEl) {
  const text = getShareText(summary);
  const file = await canvasToFile(canvas);

  if (navigator.share) {
    try {
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: "2026 Wrapped + 2027 Vision Card", text, files: [file] });
      } else {
        await navigator.share({ title: "2026 Wrapped + 2027 Vision Card", text, url: window.location.href });
      }
      feedbackEl.textContent = "Shared successfully!";
      return;
    } catch (err) {
      if (err.name === "AbortError") return;
    }
  }

  feedbackEl.textContent = "Phone share menu isn't supported on this browser — downloading your PNG instead.";
  downloadVisionCard(canvas);
}

export function buildShareButtons({ gridEl, feedbackEl, canvas, summary }) {
  const text = getShareText(summary);
  const encText = encodeURIComponent(text);
  const encUrl = encodeURIComponent(window.location.href);

  const platforms = [
    { name: "WhatsApp", url: `https://wa.me/?text=${encText}` },
    { name: "Telegram", url: `https://t.me/share/url?url=${encUrl}&text=${encText}` },
    { name: "X (Twitter)", url: `https://twitter.com/intent/tweet?text=${encText}` },
    { name: "Facebook", url: `https://www.facebook.com/sharer/sharer.php?u=${encUrl}` },
    { name: "LinkedIn", url: `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}` },
    {
      name: "Instagram",
      fallback: "Instagram doesn't let websites post Stories directly. Downloading your PNG now — open Instagram Stories and pick it from your gallery!",
    },
    {
      name: "Snapchat",
      fallback: "Snapchat doesn't let websites send Snaps directly. Downloading your PNG now — open Snapchat and upload it from Memories/Gallery!",
    },
  ];

  gridEl.innerHTML = "";
  platforms.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-ghost btn-sm";
    btn.textContent = p.name;

    btn.addEventListener("click", () => {
      if (p.url) {
        window.open(p.url, "_blank", "noopener,noreferrer");
        feedbackEl.textContent = `Opened ${p.name}! You can also download the PNG to attach it.`;
      } else {
        downloadVisionCard(canvas);
        feedbackEl.textContent = p.fallback;
      }
    });

    gridEl.appendChild(btn);
  });
}