/* =========================================================================
   desktop.js
   Everything about the "desktop shell": double-click-to-open icons,
   the running-apps list in the taskbar, and the start menu launcher.
   ========================================================================= */

const Desktop = (() => {
  // Icon + label shown for each app's taskbar pill.
  const APP_META = {
    about: { icon: "🧑‍💻", label: "About Me" },
    projects: { icon: "🗂️", label: "Projects" },
    skills: { icon: "⚡", label: "Skills" },
    resume: { icon: "📄", label: "Resume" },
    contact: { icon: "✉️", label: "Contact" },
  };

  const taskbarApps = document.getElementById("taskbar-apps");
  const startMenu = document.getElementById("start-menu");
  const startBtn = document.getElementById("start-btn");

  /* ---------------------------- Taskbar ---------------------------- */

  function addApp(appName) {
    if (document.getElementById(`tb-${appName}`)) return; // already running
    const meta = APP_META[appName];
    if (!meta) return;

    const pill = document.createElement("button");
    pill.className = "taskbar-app";
    pill.id = `tb-${appName}`;
    pill.innerHTML = `<span>${meta.icon}</span><span>${meta.label}</span><span class="tb-dot"></span>`;
    pill.addEventListener("click", () => WindowManager.restoreOrFocus(appName));

    taskbarApps.appendChild(pill);
  }

  function removeApp(appName) {
    const pill = document.getElementById(`tb-${appName}`);
    if (pill) pill.remove();
  }

  function setActive(appName) {
    document.querySelectorAll(".taskbar-app").forEach((p) => p.classList.remove("is-active"));
    if (!appName) return;
    const pill = document.getElementById(`tb-${appName}`);
    if (pill) pill.classList.add("is-active");
  }

  /* ------------------------- Icons & Start menu ------------------------- */

  // Shared by desktop icons and start-menu items: opens an app window,
  // or opens an external link (GitHub / LinkedIn) in a new tab.
  function triggerIconAction(el) {
    const app = el.dataset.app;
    const external = el.dataset.external;

    if (external) {
      window.open(external, "_blank", "noopener");
      return;
    }
    if (app) {
      WindowManager.open(app);
      closeStartMenu();
    }
  }

  // Desktop icons open on a single click — this is deliberately simple and
  // forgiving (works identically with mouse, trackpad, and touch, with no
  // timing window that can misfire). Clicking an already-open window's icon
  // just re-focuses it, which feels natural.
  function initIcons() {
    document.querySelectorAll(".dt-icon").forEach((icon) => {
      icon.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerIconAction(icon);
      });
    });
  }

  function openStartMenu() {
    startMenu.classList.add("is-open");
    startBtn.classList.add("is-active");
  }

  function closeStartMenu() {
    startMenu.classList.remove("is-open");
    startBtn.classList.remove("is-active");
  }

  function initStartMenu() {
    startBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      startMenu.classList.contains("is-open") ? closeStartMenu() : openStartMenu();
    });

    // Start menu items open apps with a single click (it's a menu, not the desktop).
    document.querySelectorAll(".start-item").forEach((item) => {
      item.addEventListener("click", () => triggerIconAction(item));
    });

    // Clicking anywhere outside the menu (and not the start button) closes it.
    document.addEventListener("click", (e) => {
      if (!startMenu.contains(e.target) && e.target !== startBtn) {
        closeStartMenu();
      }
    });
  }

  function init() {
    initIcons();
    initStartMenu();
  }

  return { init, addApp, removeApp, setActive };
})();

// window.js refers to this shell's taskbar logic as "Taskbar" — same object.
const Taskbar = Desktop;
