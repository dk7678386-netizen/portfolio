/* =========================================================================
   theme.js
   Handles switching between dark and light desktop themes.
   The actual colors live in CSS variables (see css/style.css), this file
   just toggles the "light" class on <body> and remembers the choice.
   ========================================================================= */

(function () {
  // On page load, restore the visitor's last theme choice (defaults to dark).
  // Wrapped in try/catch: some browsers block localStorage on file:// pages,
  // and we don't want that to stop the rest of the site's scripts from running.
  try {
    const savedTheme = localStorage.getItem("portfolio-theme");
    if (savedTheme === "light") {
      document.body.classList.add("light");
      document.body.classList.remove("dark");
    }
  } catch (err) {
    console.warn("Theme preference could not be loaded:", err);
  }

  // Flips the theme and saves the new choice for next time.
  function toggleTheme() {
    document.body.classList.toggle("light");
    document.body.classList.toggle("dark");
    const isLight = document.body.classList.contains("light");
    try {
      localStorage.setItem("portfolio-theme", isLight ? "light" : "dark");
    } catch (err) {
      console.warn("Theme preference could not be saved:", err);
    }
  }

  // Expose a small public API for app.js to hook the toggle button into.
  window.ThemeManager = { toggleTheme };
})();
