"use strict";

import { urlEncode } from "./utils/urlEncode.js";
import { ripple } from "./utils/ripple.js";

export const collectionCard = (collection) => {
  const root = window.location.origin;

  const { id, title, media_count } = collection;

  const query = urlEncode({ collectionId: id, title });
  const $card = document.createElement("div");
  $card.classList.add("grid-card", "two-line", "list-item");
  $card.setAttribute("title", title);

  $card.innerHTML = `
    <div>
        <h3 class="body-large"></h3>
        <p class="body-medium label">${media_count} media</p>
    </div>

    <a href="${root}/pages/collections/collection_detail.html?${query}" class="state-layer"></a>
  `;

  $card.querySelector("h3").textContent = title;
  ripple($card);

  return $card;
};
