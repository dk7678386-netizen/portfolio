/* =========================================================================
   window.js
   Core "window manager" — everything about an app window's lifecycle:
   opening, closing, minimizing, maximizing and bringing it to the front.
   Talks to the Taskbar (defined in desktop.js) so running apps show up
   at the bottom of the screen, Windows/macOS style.
   ========================================================================= */

const WindowManager = (() => {
  let zTopCounter = 100;     // increasing counter so the most recent window wins
  let activeApp = null;      // which app is currently focused

  // Finds the window element for a given app name (e.g. "about").
  function getWindow(appName) {
    return document.querySelector(`.app-window[data-app="${appName}"]`);
  }

  // Brings a window to the front and marks it as the focused one.
  function focus(appName) {
    const win = getWindow(appName);
    if (!win) return;

    zTopCounter += 1;
    win.style.zIndex = zTopCounter;

    document.querySelectorAll(".app-window").forEach((w) => w.classList.remove("is-focused"));
    win.classList.add("is-focused");

    activeApp = appName;
    Taskbar.setActive(activeApp);
  }

  // Makes sure a window's saved position/size actually fits on screen —
  // important on smaller laptop screens, tablets, or after a resize.
  function clampToViewport(win) {
    if (win.classList.contains("is-maximized")) return;
    const margin = 8;
    const taskbarH = 56;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight - taskbarH;

    let width = win.offsetWidth;
    let height = win.offsetHeight;

    // Shrink the window itself if it's simply bigger than the screen.
    const maxW = viewportW - margin * 2;
    const maxH = viewportH - margin * 2;
    if (width > maxW) { width = maxW; win.style.width = `${width}px`; }
    if (height > maxH) { height = maxH; win.style.height = `${height}px`; }

    let left = parseFloat(win.style.left) || 0;
    let top = parseFloat(win.style.top) || 0;

    left = Math.min(Math.max(margin, left), Math.max(margin, viewportW - width - margin));
    top = Math.min(Math.max(margin, top), Math.max(margin, viewportH - height - margin));

    win.style.left = `${left}px`;
    win.style.top = `${top}px`;
  }

  // Opens (or un-minimizes) a window with a smooth fade + scale animation.
  function open(appName) {
    const win = getWindow(appName);
    if (!win) return;

    win.classList.remove("is-minimized", "is-closing");
    win.classList.add("is-open");
    clampToViewport(win);

    Taskbar.addApp(appName);
    focus(appName);

    // Little extra touch: animate the skill bars in whenever Skills opens.
    if (appName === "skills") {
      requestAnimationFrame(() => {
        win.querySelectorAll(".skill-card").forEach((card, i) => {
          setTimeout(() => card.classList.add("in-view"), i * 70);
        });
      });
    }
  }

  // Plays a quick close animation, then hides the window and clears state.
  function close(appName) {
    const win = getWindow(appName);
    if (!win) return;

    win.classList.add("is-closing");
    win.classList.remove("is-open", "is-maximized", "is-focused");

    window.setTimeout(() => {
      win.classList.remove("is-closing");
      win.querySelectorAll(".skill-card").forEach((c) => c.classList.remove("in-view"));
    }, 200);

    Taskbar.removeApp(appName);
    if (activeApp === appName) activeApp = null;
  }

  // Shrinks the window down out of view but keeps it "running" in the taskbar.
  function minimize(appName) {
    const win = getWindow(appName);
    if (!win) return;
    win.classList.add("is-minimized");
    if (activeApp === appName) activeApp = null;
    Taskbar.setActive(null);
  }

  // Toggles a window between its normal size and filling the whole desktop.
  function toggleMaximize(appName) {
    const win = getWindow(appName);
    if (!win) return;
    win.classList.toggle("is-maximized");
    focus(appName);
  }

  // Used by taskbar pills: restore if minimized, minimize if already active,
  // otherwise just bring it to the front. Mirrors real OS taskbar behaviour.
  function restoreOrFocus(appName) {
    const win = getWindow(appName);
    if (!win) return;

    if (win.classList.contains("is-minimized")) {
      win.classList.remove("is-minimized");
      focus(appName);
    } else if (activeApp === appName) {
      minimize(appName);
    } else {
      focus(appName);
    }
  }

  function isOpen(appName) {
    const win = getWindow(appName);
    return !!win && win.classList.contains("is-open");
  }

  return { open, close, minimize, toggleMaximize, focus, restoreOrFocus, isOpen, getWindow, clampToViewport };
})();
