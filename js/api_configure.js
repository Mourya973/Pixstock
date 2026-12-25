import { urlEncode } from "./utils/urlEncode.js";

async function fetchData(path, parameters) {
  const query = parameters ? `?${urlEncode(parameters)}` : "";
  const response = await fetch(`/api/pexels/${path}${query}`);
  if (!response.ok) throw new Error(`Pexels request failed (${response.status})`);
  const data = await response.json();
  if (data.source === "sample" && typeof document !== "undefined") {
    const main = document.querySelector("main");
    if (main && !main.querySelector(".sample-catalog-notice")) {
      const notice = document.createElement("p");
      notice.className = "container sample-catalog-notice";
      notice.textContent = "Browsing the Pixstock sample library.";
      main.prepend(notice);
    }
  }
  return data;
}

export const client = {
  photos: {
    search: (parameters) => fetchData("v1/search", parameters),
    curated: (parameters) => fetchData("v1/curated", parameters),
    detail: (id) => fetchData(`v1/photos/${encodeURIComponent(id)}`),
  },
  videos: {
    search: (parameters) => fetchData("v1/videos/search", parameters),
    popular: (parameters) => fetchData("v1/videos/popular", parameters),
    detail: (id) => fetchData(`v1/videos/videos/${encodeURIComponent(id)}`),
  },
  collections: {
    featured: (parameters) => fetchData("v1/collections/featured", parameters),
    detail: (id, parameters) =>
      fetchData(`v1/collections/${encodeURIComponent(id)}`, parameters),
  },
};
