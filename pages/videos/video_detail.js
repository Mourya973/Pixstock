"use strict";

import { setDownloads } from "../../js/utils/download.js";
import { showLoadError } from "../../js/utils/loadStatus.js";
import { client } from "../../js/api_configure.js";
import { ripple } from "../../js/utils/ripple.js";
import { menu } from "../../js/menu.js";
import { favorite } from "../favorite/favorite.js";

document.querySelector("[data-detail-back]").addEventListener("click", () => {
  if (document.referrer && new URL(document.referrer).origin === window.location.origin) {
    window.history.back();
  } else {
    window.location.assign("/pages/videos/videos.html");
  }
});

const $rippleElems = document.querySelectorAll("[data-ripple]");

$rippleElems.forEach(($rippleElem) => ripple($rippleElem));

window.addEventListener("loadstart", function () {
  document.body.style.opacity = "0";
});

window.addEventListener("DOMContentLoaded", function () {
  document.body.style.opacity = "1";
});

const $menuWrappers = document.querySelectorAll("[data-menu-wrapper]");

$menuWrappers.forEach(($menuWrapper) => {
  menu($menuWrapper);
});

const $favoriteBtn = document.querySelector("[data-add-favorite]");
const videoId = new URLSearchParams(window.location.search).get("id");

$favoriteBtn.disabled = true;

const $detailWrapper = document.querySelector("[data-detail-wrapper]");
const $downloadLink = document.querySelector("[data-download-link]");
const $downloadMenu = document.querySelector("[data-download-menu]");
const $downloadToggle = document.querySelector("[data-menu-toggler]");
$downloadLink.removeAttribute("href");
$downloadLink.hidden = true;
$downloadToggle.hidden = true;
$downloadToggle.disabled = true;

client.videos.detail(videoId).then((data) => {
  favorite($favoriteBtn, "videos", data);
  const {
    width,
    height,
    image,
    user,
    title,
    source,
    video_files = [],
  } = data;

  const playableFiles = video_files.filter(({ link, file_type }) =>
    link && (!file_type || file_type === "video/mp4"));
  const selected = playableFiles.find((item) => item.quality === "hd") ?? playableFiles[0];
  if (!selected) {
    showLoadError($detailWrapper, "No playable video is available.");
    return;
  }

  const options = [selected, ...playableFiles.filter((item) => item.link !== selected.link)]
    .map(({ link, width, height, quality }) => ({
      url: link,
      label: width && height ? `${width} × ${height}` : quality?.toUpperCase() ?? "Video",
    }));
  setDownloads($downloadLink, $downloadToggle, $downloadMenu, options);

  $detailWrapper.innerHTML = `
    <div class="detail-banner" style="aspect-ratio: ${width} / ${height}">
        <video poster="${image}" controls playsinline preload="metadata" class="img-cover" data-video></video>
    </div>

    <p class="title-small">${source === "sample" ? title : `Video by <span class="color-primary">${user?.name ?? "Pexels contributor"}</span>`}</p>
  `;
  const player = $detailWrapper.querySelector("[data-video]");
  player.addEventListener("error", () => {
    showLoadError($detailWrapper, "This video could not be played. You can still try downloading it.");
  }, { once: true });
  player.src = selected.link;
}).catch(() => {
  $favoriteBtn.disabled = true;
  showLoadError($detailWrapper, "Could not load this video.");
});
