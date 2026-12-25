import { paginate } from "../../js/utils/pagination.js";
"use strict";

import { client } from "../../js/api_configure.js";
import { gridInit, updateGrid } from "../../js/utils/masonry_grid.js";
import { photoCard } from "../../js/photo_card.js";
import { videoCard } from "../../js/video_card.js";
import { urlDecode } from "../../js/utils/urlDecode.js";

const $collectionGrid = document.querySelector("[data-collection-grid]");
const $title = document.querySelector("[data-title]");
const collectionGrid = gridInit($collectionGrid);
const perPage = 30;
const { collectionId, title } = urlDecode(window.location.search);
const heading = title ? `${title} collections` : "Collection";
$title.textContent = heading;
document.title = heading;

const cardByType = new Map([["photo", photoCard], ["video", videoCard]]);
paginate(
  document.querySelector("[data-loader]"),
  perPage,
  (page) => client.collections.detail(collectionId, { per_page: perPage, page }),
  (data) => data.media,
  (item) => {
    const createCard = cardByType.get(item.type?.toLowerCase());
    if (createCard) {
      updateGrid(createCard(item), collectionGrid.columnsHeight, collectionGrid.$columns);
    }
  },
);
