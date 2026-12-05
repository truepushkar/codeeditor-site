/* Code Editor — interaction layer.
   The product UI on this page is the app's own screenshots, so nothing here
   imitates the editor. This drives the page's own controls: the header menu
   and the split download button. */

(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* --------------------------------------------------------- download menu */
  (function dlmenu() {
    const btn = $("#dlmore");
    const menu = $("#dlmenu");
    if (!btn || !menu) return;

    const close = () => {
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      menu.hidden = false;
      btn.setAttribute("aria-expanded", "true");
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (menu.hidden) open(); else close();
    });

    document.addEventListener("pointerdown", (e) => {
      if (menu.hidden) return;
      if (menu.contains(e.target) || btn.contains(e.target)) return;
      close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        close();
        btn.focus();
      }
    });
  })();

  /* ------------------------------------------------------------ mobile menu */
  (function menu() {
    const box = $(".menu");
    if (!box) return;

    $$(".menu > nav a").forEach((a) => {
      a.addEventListener("click", () => { box.open = false; });
    });

    document.addEventListener("pointerdown", (e) => {
      if (!box.open) return;
      if (box.contains(e.target)) return;
      box.open = false;
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && box.open) {
        box.open = false;
        const s = $(".menu > summary");
        if (s) s.focus();
      }
    });
  })();
})();
