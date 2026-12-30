const MESSAGE = "My 2027 vision card ✨ Make yours:";
const getLink = () =>
  location.protocol.startsWith("http") ? location.href.split("#")[0] : "";

const LINKS = {
  WhatsApp: (t, u) => `https://wa.me/?text=${t}%20${u}`,
  Telegram: (t, u) => `https://t.me/share/url?url=${u}&text=${t}`,
  X: (t, u) => `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
  Facebook: (t, u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`,
  LinkedIn: (t, u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
};

export function wireShareButtons({ sharesEl, noteEl, getCardFile, onDownload }) {
  if (!sharesEl) return;

  sharesEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-app]");
    if (!btn) return;

    const app = btn.dataset.app;
    if (noteEl) noteEl.textContent = "";

    const cardFile = getCardFile ? getCardFile() : null;
    const sendsImage = ["Instagram", "Snapchat", "WhatsApp", "other"].includes(app);

    if (sendsImage && cardFile && navigator.canShare?.({ files: [cardFile] })) {
      if (app !== "other" && noteEl) {
        noteEl.textContent = `Choose ${app} in the list that opens.`;
      }
      try {
        await navigator.share({
          files: [cardFile],
          text: `${MESSAGE} ${getLink()}`,
        });
      } catch {}
      return;
    }

    if (LINKS[app]) {
      const url = getLink();
      if (!url && app !== "WhatsApp" && app !== "X") {
        if (noteEl) {
          noteEl.textContent = "Deploy online first to share a live link.";
        }
        return;
      }
      window.open(
        LINKS[app](encodeURIComponent(MESSAGE), encodeURIComponent(url)),
        "_blank",
        "noopener"
      );
      return;
    }

    if (onDownload) onDownload();
    if (noteEl) {
      noteEl.textContent = "Card downloaded! Upload it from your gallery or files.";
    }
  });
}