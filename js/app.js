"use strict";

import { showLoadError } from "./utils/loadStatus.js";
import { client } from "./api_configure.js";
import { collectionCard } from "./collection_card.js";
import { photoCard } from "./photo_card.js";
import { gridInit, updateGrid } from "./utils/masonry_grid.js";
import { videoCard } from "./video_card.js";

const $photoGrid = document.querySelector("[data-photo-grid]");

$photoGrid.innerHTML = `<div class="skeleton"></div>`.repeat(18);

client.photos.curated({ page: 1, per_page: 20 }).then((data) => {
  $photoGrid.innerHTML = "";

  const photoGrid = gridInit($photoGrid);

  data.photos.forEach((photo) => {
    const $photoCard = photoCard(photo);

    updateGrid($photoCard, photoGrid.columnsHeight, photoGrid.$columns);
  });
}).catch(() => {
  $photoGrid.replaceChildren();
  showLoadError($photoGrid, "Could not load photos.");
});

const $videoGrid = document.querySelector("[data-video-grid]");

$videoGrid.innerHTML = `<div class="skeleton"></div>`.repeat(18);

client.videos.popular({ per_page: 20 }).then((data) => {
  $videoGrid.innerHTML = "";
  const videoGrid = gridInit($videoGrid);

  data.videos.forEach((video) => {
    const $videoCard = videoCard(video);

    updateGrid($videoCard, videoGrid.columnsHeight, videoGrid.$columns);
  });
}).catch(() => {
  $videoGrid.replaceChildren();
  showLoadError($videoGrid, "Could not load videos.");
});

const $collectionGrid = document.querySelector("[data-collection-grid]");

client.collections.featured({ per_page: 18 }).then((data) => {
  data.collections.forEach((collection) => {
    const $collectionCard = collectionCard(collection);

    $collectionGrid.appendChild($collectionCard)
  });
}).catch(() => {
  $collectionGrid.replaceChildren();
  showLoadError($collectionGrid, "Could not load collections.");
});
