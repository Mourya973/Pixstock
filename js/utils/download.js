import { showLoadError } from "./loadStatus.js";

function configureDownload(link, source) {
  const url = new URL(source, window.location.href);
  if (!["http:", "https:"].includes(url.protocol)) return;
  const filename = url.pathname.split("/").at(-1) || "pixstock-media";
  link.href = url.href;
  link.download = filename;

  if (url.origin === window.location.origin) return;

  link.target = "_blank";
  link.rel = "noopener";
  let loading = false;
  let error;
  link.addEventListener("click", async (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (loading) return;

    loading = true;
    error?.remove();
    link.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Download unavailable.");
      const objectUrl = URL.createObjectURL(await response.blob());
      const save = document.createElement("a");
      save.href = objectUrl;
      save.download = filename;
      document.body.append(save);
      save.click();
      save.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
    } catch {
      const wrapper = link.closest("[data-menu-wrapper]");
      error = showLoadError(wrapper.parentElement, "Could not download this file directly.");
      const original = document.createElement("a");
      original.href = url.href;
      original.target = "_blank";
      original.rel = "noopener";
      original.textContent = "Open original file";
      error.append(" ", original);
    } finally {
      loading = false;
      link.removeAttribute("aria-busy");
    }
  });
}

export function setDownloads(primary, toggle, menu, options) {
  if (!options.length) return;
  configureDownload(primary, options[0].url);
  primary.hidden = false;

  if (options.length === 1) return;
  for (const { url, label } of options) {
    const link = document.createElement("a");
    link.className = "menu-item";
    link.dataset.menuItem = "";
    link.textContent = label;
    configureDownload(link, url);
    menu.append(link);
  }
  toggle.hidden = false;
  toggle.disabled = false;
}
