"use strict";

export const ripple = function ($rippleElem) {
  $rippleElem.addEventListener("pointerdown", function (e) {
    e.stopImmediatePropagation();

    const $ripple = document.createElement("div");
    $ripple.classList.add("ripple");

    this.appendChild($ripple);

    const removeRipple = () => {
      this.removeEventListener("pointerup", removeRipple);
      this.removeEventListener("pointerleave", removeRipple);
      this.removeEventListener("pointercancel", removeRipple);

      $ripple.animate(
        {
          opacity: 0,
        },
        { fill: "forwards", duration: 200 },
      );

      setTimeout(() => {
        $ripple.remove();
      }, 1000);
    };

    this.addEventListener("pointerup", removeRipple);
    this.addEventListener("pointerleave", removeRipple);
    this.addEventListener("pointercancel", removeRipple);

    const isNotIconButton = !this.classList.contains("icon-btn");

    if (isNotIconButton) {
      const rippleSize = Math.max(this.clientWidth, this.clientHeight);
      const bounds = this.getBoundingClientRect();

      $ripple.style.top = `${e.clientY - bounds.top}px`;
      $ripple.style.left = `${e.clientX - bounds.left}px`;
      $ripple.style.width = `${rippleSize}px`;
      $ripple.style.height = `${rippleSize}px`;
    }
  });
};
