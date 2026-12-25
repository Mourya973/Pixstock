"use strict";

import { readFavorites } from "./utils/favoriteStorage.js";

import { gridInit, updateGrid } from "./utils/masonry_grid.js";
import { segment } from "./segment_btn.js";
import { photoCard } from "./photo_card.js";
import { videoCard } from "./video_card.js";

const $favoriteSegment = document.querySelector("[data-segment='favorite']");
let favType = "photos";

segment($favoriteSegment, (segmentValue) => {
  favType = segmentValue;

  renderFavorites();
});

const $favGrid = document.querySelector("[data-fav-grid]");
function renderFavorites() {
  $favGrid.replaceChildren();
  const items = Object.values(readFavorites()[favType]);
  if (!items.length) {
    const empty = document.createElement("p");
    empty.setAttribute("role", "status");
    empty.textContent = favType === "photos" ? "No favorite photos yet." : "No favorite videos yet.";
    $favGrid.append(empty);
    return;
  }
  const grid = gridInit($favGrid);
  const createCard = favType === "photos" ? photoCard : videoCard;

  items.forEach((item) => {
    updateGrid(createCard(item), grid.columnsHeight, grid.$columns);
  });
}

renderFavorites();
$favGrid.addEventListener("favorite-change", renderFavorites);

window.addEventListener("pageshow", (event) => {
  if (event.persisted) renderFavorites();
});
window.addEventListener("storage", (event) => {
  if (!event.key || event.key === "favorite") renderFavorites();
});
