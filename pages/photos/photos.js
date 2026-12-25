"use strict";

import { client } from "../../js/api_configure.js";
import { gridInit, updateGrid } from "../../js/utils/masonry_grid.js";
import { photoCard } from "../../js/photo_card.js";
import { updateUrl } from "../../js/utils/updateUrl.js";
import { urlDecode } from "../../js/utils/urlDecode.js";
import { paginate } from "../../js/utils/pagination.js";
import { filter } from "../../js/filter.js";

const $filterbar = document.querySelector("[data-filter-bar]");

const $filterWrappers = document.querySelectorAll("[data-filter]");

$filterWrappers.forEach(($filterWrapper) => {
  filter($filterWrapper, window.filterObj, (newObj) => {
    window.filterObj = newObj;
    updateUrl(newObj, "photos");
  });
});

const $photoGrid = document.querySelector("[data-photo-grid]");

const $title = document.querySelector("[data-title]");

const photoGrid = gridInit($photoGrid);
const perPage = 30;
const search = urlDecode(window.location.search);
const query = search.query?.trim();
const title = query ? `${query} photos` : "Curated photos";

$filterbar.style.display = query ? "flex" : "none";
$title.textContent = title;
document.title = title;

paginate(
  document.querySelector("[data-loader]"),
  perPage,
  (page) => client.photos[query ? "search" : "curated"]({
    ...(query ? { ...search, query } : {}),
    per_page: perPage,
    page,
  }),
  (data) => data.photos,
  (item) => updateGrid(photoCard(item), photoGrid.columnsHeight, photoGrid.$columns),
);
