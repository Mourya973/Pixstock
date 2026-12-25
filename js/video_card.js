"use strict";

import { ripple } from "./utils/ripple.js";
import { favorite } from "../pages/favorite/favorite.js";
import { hoverOnPlay } from "./utils/hoverOnPlay.js";

export const videoCard = (video) => {
  const root = window.location.origin;

  const { width, height, id, image, title, video_files = [] } = video;

  const sdVideo =
    video_files.find((item) => item.quality === "sd" && item.width < 1000) ??
    video_files.find((item) => item.quality === "sd") ??
    video_files[0];

  const $card = document.createElement("div");
  $card.classList.add("card", "grid-item", "video");

  $card.innerHTML = `
  <div class="card-banner" style="--width: ${width};--height: ${height}">
        <video poster="${image}" muted loop preload="none" class="img-cover" data-video>
            ${sdVideo ? `<source src="${sdVideo.link}" type="${sdVideo.file_type}"/>` : ""}
        </video>
    </div>

    <div class="card-content">
        <button class="icon-btn small" data-ripple data-favorite-btn>
            <span class="material-symbols-outlined leading-icon" aria-hidden="true">favorite</span>

            <div class="state-layer"></div>
        </button>
    </div>

    <span class="card-badge" data-card-badge>
        <span class="material-symbols-outlined" aria-hidden="true">play_arrow</span>
    </span>

    <a href="${root}/pages/videos/video_detail.html?id=${id}" class="state-layer"></a>
  `;

  $card.querySelector("a").setAttribute("aria-label", title ? "View video: " + title : "View video");
  const $rippleElems = [$card, $card.querySelector("[data-ripple]")];

  $rippleElems.forEach(($rippleElem) => ripple($rippleElem));

  const $favoriteBtn = $card.querySelector("[data-favorite-btn]");
  favorite($favoriteBtn, "videos", video);

  if (sdVideo) hoverOnPlay($card);

  return $card;
};
