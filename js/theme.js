"use strict";

const root = document.documentElement;
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

try {
  const saved = sessionStorage.getItem("theme");
  root.dataset.theme = saved === "dark" || saved === "light" ? saved : preferredTheme;
} catch {
  root.dataset.theme = preferredTheme;
}

window.addEventListener("DOMContentLoaded", () => {
  document.querySelector("[data-theme-toggler]")?.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    try {
      sessionStorage.setItem("theme", nextTheme);
    } catch {
      // The active page still uses the chosen theme when storage is unavailable.
    }
  });
});
