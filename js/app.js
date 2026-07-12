/* =========================================================================
   app.js
   Entry point — runs once the page has loaded and wires every piece
   (windows, drag, desktop shell, theme, clock, contact form) together.
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* ---- Window dragging & resizing ---- */
  DragManager.initDraggableWindows();

  /* ---- Title bar buttons: minimize / maximize / close ---- */
  document.querySelectorAll(".app-window").forEach((win) => {
    const appName = win.dataset.app;
    win.querySelector(".win-min").addEventListener("click", () => WindowManager.minimize(appName));
    win.querySelector(".win-max").addEventListener("click", () => WindowManager.toggleMaximize(appName));
    win.querySelector(".win-close").addEventListener("click", () => WindowManager.close(appName));
  });

  /* ---- Desktop icons + start menu ---- */
  Desktop.init();

  /* ---- Theme toggle button ---- */
  document.getElementById("theme-toggle").addEventListener("click", ThemeManager.toggleTheme);

  /* ---- Live taskbar clock ---- */
  function updateClock() {
    const now = new Date();
    document.getElementById("clock-time").textContent =
      now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    document.getElementById("clock-date").textContent =
      now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* ---- Contact form (front-end only demo submit) ---- */
  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("contact-status");
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    contactStatus.textContent = "Sending…";
    setTimeout(() => {
      contactStatus.textContent = "Thanks! Your message has been noted — I'll reply by email soon.";
      contactForm.reset();
    }, 700);
  });

  /* ---- Greet visitors by opening the About window automatically ---- */
  setTimeout(() => WindowManager.open("about"), 450);

  /* ---- Keep open windows on-screen after a resize / orientation change ---- */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      document.querySelectorAll(".app-window.is-open").forEach((win) => {
        WindowManager.clampToViewport(win);
      });
    }, 150);
  });
});
