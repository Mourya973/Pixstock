"use strict";

import { readFavorites } from "../../js/utils/favoriteStorage.js";

import { showLoadError } from "../../js/utils/loadStatus.js";
import { client } from "../../js/api_configure.js";
import { ripple } from "../../js/utils/ripple.js";
import { menu } from "../../js/menu.js";
import { favorite } from "../favorite/favorite.js";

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

const favoriteVideos = readFavorites().videos;
const $favoriteBtn = document.querySelector("[data-add-favorite]");
const videoId = new URLSearchParams(window.location.search).get("id");

$favoriteBtn.classList[favoriteVideos[videoId] ? "add" : "remove"]("active");
if (videoId) favorite($favoriteBtn, "videos", videoId);
else $favoriteBtn.disabled = true;

const $detailWrapper = document.querySelector("[data-detail-wrapper]");
const $downloadLink = document.querySelector("[data-download-link]");
const $downloadMenu = document.querySelector("[data-download-menu]");
const $downloadToggle = document.querySelector("[data-menu-toggler]");
$downloadLink.removeAttribute("href");
$downloadToggle.disabled = true;

client.videos.detail(videoId).then((data) => {
  const {
    width,
    height,
    image,
    user,
    title,
    source,
    video_files = [],
  } = data;

  const selectedVideo = video_files.find((item) => item.quality === "hd") ?? video_files[0];
  $downloadLink.toggleAttribute("hidden", !selectedVideo);
  if (!selectedVideo) {
    showLoadError($detailWrapper, "No playable video is available.");
    return;
  }

  const { file_type, link } = selectedVideo;

  $downloadToggle.disabled = false;
  $downloadLink.href = link;

  video_files.forEach((item) => {
    const { height, width, quality, link } = item;

    $downloadMenu.innerHTML += `
      <a href="${link}" download class="menu-item">
          <span class="label-large text">${quality.toUpperCase()}</span>

          <span class="label-large trailing-text">${width}x${height}</span>

          <div class="state-layer"></div>
      </a>
    `;
  });

  $detailWrapper.innerHTML = `
    <div class="detail-banner" style="aspect-ratio: ${width} / ${height}">
        <video poster="${image}" controls class="img-cover" data-video>
            <source src="${link}" type="${file_type}" />
        </video>
    </div>

    <p class="title-small">${source === "sample" ? title : `Video by <span class="color-primary">${user?.name ?? "Pexels contributor"}</span>`}</p>
  `;
}).catch(() => {
  $favoriteBtn.disabled = true;
  showLoadError($detailWrapper, "Could not load this video.");
});
