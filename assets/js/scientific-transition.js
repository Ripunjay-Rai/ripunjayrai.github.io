(() => {
  "use strict";
  const overlay = document.querySelector(".rr-page-transition");
  if (!overlay) return;
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = "rr-science-nav";
  const localPath = () => location.pathname + location.search;
  let pending = false, exitTimer = 0, revealTimer = 0;
  function reset() {
    clearTimeout(exitTimer); clearTimeout(revealTimer);
    pending = false;
    overlay.classList.remove("is-exiting", "is-entering");
    root.removeAttribute("data-rr-arrive");
  }
  function arrive() {
    let incoming = false;
    try {
      const state = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      incoming = !!state && state.path === localPath() && Date.now() - state.time < 15000;
      if (state) sessionStorage.removeItem(storageKey);
    } catch (_) {}
    if (!incoming || motion.matches) { root.removeAttribute("data-rr-arrive"); return; }
    overlay.classList.add("is-entering");
    root.removeAttribute("data-rr-arrive");
    revealTimer = setTimeout(reset, 480);
  }
  arrive();
  function eligible(event, anchor) {
    if (!anchor || motion.matches || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        anchor.hasAttribute("download") || anchor.getAttribute("role") === "button" ||
        (anchor.target && anchor.target.toLowerCase() !== "_self")) return null;
    const raw = anchor.getAttribute("href");
    if (!raw || raw.startsWith("#")) return null;
    let url;
    try { url = new URL(raw, location.href); } catch (_) { return null; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) ||
        url.pathname === location.pathname || /\.[a-z0-9]+$/i.test(url.pathname) && !/\.html?$/i.test(url.pathname)) return null;
    return url;
  }
  document.addEventListener("click", event => {
    const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
    const url = eligible(event, anchor);
    if (!url) return;
    event.preventDefault();
    // Last clicked internal page wins, including during an existing transition.
    if (pending) clearTimeout(exitTimer);
    else {
      clearTimeout(revealTimer);
      overlay.classList.remove("is-entering");
      overlay.classList.add("is-exiting");
      pending = true;
    }
    exitTimer = setTimeout(() => {
      try { sessionStorage.setItem(storageKey, JSON.stringify({path:url.pathname+url.search,time:Date.now()})); } catch (_) {}
      location.assign(url.href);
    }, 240);
  });
  // Returning with browser history must never leave the outgoing overlay on screen.
  window.addEventListener("pageshow", event => { if (event.persisted) reset(); });
  window.addEventListener("pagehide", () => { clearTimeout(exitTimer); clearTimeout(revealTimer); });
  if (motion.addEventListener) motion.addEventListener("change", () => {
    if (motion.matches && !pending) reset();
  });
})();
