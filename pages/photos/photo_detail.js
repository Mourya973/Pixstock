"use strict";

import { readFavorites } from "../../js/utils/favoriteStorage.js";

import { showLoadError } from "../../js/utils/loadStatus.js";
import { client } from "../../js/api_configure.js";
import { ripple } from "../../js/utils/ripple.js";
import { gridInit, updateGrid } from "../../js/utils/masonry_grid.js";
import { photoCard } from "../../js/photo_card.js";
import { menu } from "../../js/menu.js";
import { favorite } from "../favorite/favorite.js";

const $rippleElems = document.querySelectorAll("[data-ripple]");

$rippleElems.forEach(($rippleElem) => ripple($rippleElem));

window.addEventListener("loadstart", function () {
  document.body.style.opacity = "0";
});

window.addEventListener("DOMContentLoaded", function () {
  document.body.style.opacity = "1";
});

const $menuWrappers = document.querySelectorAll("[data-menu-wrapper]");

$menuWrappers.forEach(($menuWrapper) => {
  menu($menuWrapper);
});

const favoritePhotos = readFavorites().photos;
const $favoriteBtn = document.querySelector("[data-add-favorite]");
const photoId = new URLSearchParams(window.location.search).get("id");

$favoriteBtn.classList[favoritePhotos[photoId] ? "add" : "remove"]("active");
if (photoId) favorite($favoriteBtn, "photos", photoId);
else $favoriteBtn.disabled = true;

const $detailWrapper = document.querySelector("[data-detail-wrapper]");
const $downloadLink = document.querySelector("[data-download-link]");
const $downloadMenu = document.querySelector("[data-download-menu]");
const $downloadToggle = document.querySelector("[data-menu-toggler]");
$downloadLink.removeAttribute("href");
$downloadToggle.disabled = true;

client.photos.detail(photoId).then((data) => {
  const { avg_color, height, width, photographer, alt, src, source, keywords } = data;

  $downloadToggle.disabled = false;
  $downloadLink.href = src.original;

  Object.entries(src).forEach((item) => {
    const [key, value] = item;

    $downloadMenu.innerHTML += `
      <a href="${value}" download class="menu-item" data-ripple data-menu-item>
          <span class="label-large text">${key}</span>

          <div class="state-layer"></div>
      </a>
    `;
  });

  $detailWrapper.innerHTML = `
      <figure class="detail-banner" style="aspect-ratio: ${width} / ${height}; background-color: ${avg_color}">
            <img
              src="${src.large2x}"
              alt="${alt}"
              width="${width}"
              height="${height}"
              class="img-cover"
            />
      </figure>

      <p class="title-small">
          ${source === "sample" ? alt : `Photograph by <span class="color-primary">${photographer}</span>`}
      </p>
  `;

  const $detailImg = $detailWrapper.querySelector("img");

  $detailImg.addEventListener("load", function () {
    this.animate(
      {
        opacity: [0, 1],
      },
      { duration: 400, fill: "forwards" },
    );
  }, { once: true });

  const similarQuery = source === "sample" ? keywords.split(" ")[0] : alt;
  if (similarQuery) {
    return client.photos.search({ query: similarQuery, page: 1, per_page: 30 })
      .then(({ photos }) => loadSimilar({ photos: photos.filter((photo) => String(photo.id) !== photoId) }))
      .catch(() => showLoadError($photoGrid, "Could not load similar photos."))
      .finally(() => { $loader.style.display = "none"; });
  }
  loadSimilar({ photos: [] });
}).catch(() => {
  $favoriteBtn.disabled = true;
  showLoadError($detailWrapper, "Could not load this photo.");
  $loader.style.display = "none";
});

const $photoGrid = document.querySelector("[data-photo-grid]");
const photoGrid = gridInit($photoGrid);
const $loader = document.querySelector("[data-loader]");

const loadSimilar = function (data) {
  $loader.style.display = "none";
  if (!data.photos.length) {
    const empty = document.createElement("p");
    empty.textContent = "No similar photos found.";
    $photoGrid.append(empty);
  }
  data.photos.forEach((photo) => {
    const $card = photoCard(photo);

    updateGrid($card, photoGrid.columnsHeight, photoGrid.$columns);
  });
};
