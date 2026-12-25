import { client } from "../../js/api_configure.js";
import { readFavorites } from "../../js/utils/favoriteStorage.js";
import { showLoadError } from "../../js/utils/loadStatus.js";

export function favorite(button, type, id) {
  let error;
  button.addEventListener("click", async () => {
    error?.remove();
    button.disabled = true;
    try {
      const removing = Object.hasOwn(readFavorites()[type], id);
      const item = removing ? null : await client[type].detail(id);
      const favorites = readFavorites();
      if (removing) delete favorites[type][id];
      else favorites[type][id] = item;
      localStorage.setItem("favorite", JSON.stringify(favorites));
      button.classList.toggle("active", !removing);
      button.dispatchEvent(new Event("favorite-change", { bubbles: true }));
    } catch {
      error = showLoadError(button.parentElement, "Could not update favorites.");
    } finally {
      button.disabled = false;
    }
  });
}
