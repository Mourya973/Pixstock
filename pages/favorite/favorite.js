import { readFavorites } from "../../js/utils/favoriteStorage.js";
import { showLoadError } from "../../js/utils/loadStatus.js";

export function favorite(button, type, item) {
  const id = item.id;
  button.setAttribute("aria-label", type === "photos" ? "Favorite photo" : "Favorite video");

  function updateButton(active) {
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }

  updateButton(Object.hasOwn(readFavorites()[type], id));
  button.disabled = false;
  let error;
  button.addEventListener("click", () => {
    error?.remove();
    try {
      const favorites = readFavorites();
      const active = !Object.hasOwn(favorites[type], id);
      if (active) favorites[type][id] = item;
      else delete favorites[type][id];
      localStorage.setItem("favorite", JSON.stringify(favorites));
      updateButton(active);
      button.dispatchEvent(new Event("favorite-change", { bubbles: true }));
    } catch {
      error = showLoadError(button.parentElement, "Could not update favorites.");
    }
  });
}
