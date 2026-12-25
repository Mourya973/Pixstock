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
  const grid = gridInit($favGrid);
  const createCard = favType === "photos" ? photoCard : videoCard;

  Object.values(readFavorites()[favType]).forEach((item) => {
    updateGrid(createCard(item), grid.columnsHeight, grid.$columns);
  });
}

renderFavorites();
$favGrid.addEventListener("favorite-change", renderFavorites);
