export function hoverOnPlay(card) {
  const video = card.querySelector("[data-video]");
  const badge = card.querySelector("[data-card-badge]");
  let timer;
  let hovering = false;

  card.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    hovering = true;
    timer = setTimeout(async () => {
      try {
        await video.play();
        if (hovering) badge.style.display = "none";
      } catch {
        badge.style.display = "";
      }
    }, 500);
  });

  card.addEventListener("pointerleave", () => {
    hovering = false;
    clearTimeout(timer);
    video.pause();
    badge.style.display = "";
  });
}
