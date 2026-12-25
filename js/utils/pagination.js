import { showLoadError } from "./loadStatus.js";

export function paginate(loader, perPage, request, selectItems, renderItem) {
  let page = 1;
  let hasMore = true;
  let loading = false;
  let failed = false;

  async function load() {
    if (loading || !hasMore) return;
    loading = true;
    failed = false;
    loader.style.display = "";
    try {
      const data = await request(page);
      const items = selectItems(data);
      items.forEach(renderItem);
      hasMore = items.length > 0 && ("next_page" in data
        ? Boolean(data.next_page)
        : page * perPage < data.total_results);
      if (!hasMore) {
        loader.style.display = "none";
        window.removeEventListener("scroll", loadNearBottom);
        if (page === 1 && items.length === 0) {
          const empty = document.createElement("p");
          empty.setAttribute("role", "status");
          empty.textContent = "No results found.";
          loader.before(empty);
        }
      }
      page++;
    } catch {
      failed = true;
      loader.style.display = "none";
      showLoadError(loader.parentElement, "Could not load results.", load);
    } finally {
      loading = false;
    }
  }

  function loadNearBottom() {
    if (!failed && loader.getBoundingClientRect().top < window.innerHeight * 2) load();
  }

  window.addEventListener("scroll", loadNearBottom, { passive: true });
  load();
}
