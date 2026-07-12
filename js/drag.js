/* =========================================================================
   drag.js
   Makes every .app-window draggable by its title bar, and resizable via
   the small handle in the bottom-right corner. Uses the Pointer Events
   API so the same code works for mouse, trackpad and touch.
   ========================================================================= */

const DragManager = (() => {
  // Wires up dragging for a single window, using its title bar as the handle.
  function makeDraggable(win) {
    const bar = win.querySelector(".win-titlebar");
    let dragging = false;
    let startX, startY, startLeft, startTop;

    bar.addEventListener("pointerdown", (e) => {
      // Don't start a drag if the click was on one of the control buttons.
      if (e.target.closest(".win-btn")) return;
      // Maximized windows shouldn't be draggable until restored.
      if (win.classList.contains("is-maximized")) return;

      dragging = true;
      win.classList.add("is-dragging");
      WindowManager.focus(win.dataset.app);

      startX = e.clientX;
      startY = e.clientY;
      const rect = win.getBoundingClientRect();
      const parentRect = win.parentElement.getBoundingClientRect();
      startLeft = rect.left - parentRect.left;
      startTop = rect.top - parentRect.top;

      bar.setPointerCapture(e.pointerId);
    });

    bar.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      // Keep the title bar from being dragged fully off-screen.
      const newTop = Math.max(-4, startTop + dy);
      const newLeft = startLeft + dx;

      win.style.left = `${newLeft}px`;
      win.style.top = `${newTop}px`;
    });

    function stopDrag() {
      dragging = false;
      win.classList.remove("is-dragging");
    }
    bar.addEventListener("pointerup", stopDrag);
    bar.addEventListener("pointercancel", stopDrag);
  }

  // Wires up the bottom-right resize handle for a single window.
  function makeResizable(win) {
    const handle = win.querySelector(".win-resize-handle");
    if (!handle) return;

    let resizing = false;
    let startX, startY, startW, startH;

    handle.addEventListener("pointerdown", (e) => {
      if (win.classList.contains("is-maximized")) return;
      resizing = true;
      WindowManager.focus(win.dataset.app);

      startX = e.clientX;
      startY = e.clientY;
      const rect = win.getBoundingClientRect();
      startW = rect.width;
      startH = rect.height;

      handle.setPointerCapture(e.pointerId);
      e.stopPropagation(); // don't also trigger drag
    });

    handle.addEventListener("pointermove", (e) => {
      if (!resizing) return;
      const dw = e.clientX - startX;
      const dh = e.clientY - startY;
      win.style.width = `${Math.max(300, startW + dw)}px`;
      win.style.height = `${Math.max(220, startH + dh)}px`;
    });

    function stopResize() {
      resizing = false;
    }
    handle.addEventListener("pointerup", stopResize);
    handle.addEventListener("pointercancel", stopResize);
  }

  // Runs once on page load: attach drag + resize + focus-on-click to every window.
  function initDraggableWindows() {
    document.querySelectorAll(".app-window").forEach((win) => {
      makeDraggable(win);
      makeResizable(win);
      // Clicking anywhere on a window (not just the title bar) brings it forward.
      win.addEventListener("pointerdown", () => WindowManager.focus(win.dataset.app));
    });
  }

  return { initDraggableWindows };
})();
