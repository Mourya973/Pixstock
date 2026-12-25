"use strict";

import { addEventOnElements } from "./utils/event.js";

export const menu = function ($menuWrapper, callback) {
  const $menu = $menuWrapper.querySelector("[data-menu]");
  const $menuTogglers = $menuWrapper.querySelectorAll("[data-menu-toggler]");

  function setExpanded(expanded) {
    $menu.classList.toggle("expanded", expanded);
    $menuTogglers.forEach((button) => button.setAttribute("aria-expanded", String(expanded)));
  }

  addEventOnElements($menuTogglers, "click", () => {
    setExpanded(!$menu.classList.contains("expanded"));
  });

  $menu.addEventListener("click", (event) => {
    const item = event.target.closest("[data-menu-item]");
    if (!item || !$menu.contains(item)) return;
    setExpanded(false);
    callback?.(item.dataset.menuItem);
  });
};
