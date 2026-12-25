import { paginate } from "../../js/utils/pagination.js";
"use strict";

import { client } from "../../js/api_configure.js";
import { collectionCard } from "../../js/collection_card.js";

const $collectionGrid = document.querySelector("[data-collection-grid]");
const perPage = 36;
paginate(
  document.querySelector("[data-loader]"),
  perPage,
  (page) => client.collections.featured({ per_page: perPage, page }),
  (data) => data.collections,
  (item) => $collectionGrid.append(collectionCard(item)),
);
