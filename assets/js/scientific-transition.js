(() => {
  "use strict";
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  // Only native navigation events are observed. Clicks, URL history, links and
  // scrolling remain browser-owned, including external and modified clicks.
  const order = {publications:1,portfolio:2,cv:3,contact:4};
  function index(url) {
    if (!url) return null;
    try {
      const path = new URL(url, location.href).pathname.replace(/\/$/, "");
      const last = path.split("/").pop().replace(/\.html?$/, "");
      return order[last] || 0;
    } catch (_) { return null; }
  }
  function direction(activation) {
    if (!activation) return;
    const from = index(activation.from?.url), to = index(activation.entry?.url);
    if (from !== null && to !== null) root.dataset.rrNavDirection = to < from ? "back" : "forward";
  }
  // A hero far outside the viewport should fade in on the destination rather
  // than fly hundreds of pixels into view. Revert the temporary override.
  const heroSelector = ".rr-hero,.rr-pubs-hero,.rr-port-hero,.rr-cv-hero,.rr-contact-hero,.rr-energy-figure,.rr-shape-panel,.author-profile-card.rr-author-science";
  let hidden = [];
  function restore() {
    for (const item of hidden) item.el.style.viewTransitionName = item.old;
    hidden = [];
    delete root.dataset.rrNavDirection;
  }
  window.addEventListener("pageswap", event => {
    if (!event.viewTransition) return;
    if (motion.matches) { event.viewTransition.skipTransition();return; }
    direction(event.activation);
    for (const el of document.querySelectorAll(heroSelector)) {
      const box = el.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= innerHeight) {
        hidden.push({el,old:el.style.viewTransitionName});
        el.style.viewTransitionName = "none";
      }
    }
    event.viewTransition.finished.then(restore,restore);
  });
  window.addEventListener("pagereveal", event => {
    if (!event.viewTransition) return;
    if (motion.matches) { event.viewTransition.skipTransition();return; }
    direction(window.navigation?.activation);
    event.viewTransition.finished.then(restore,restore);
  });
  window.addEventListener("pageshow", event => { if (event.persisted) restore(); });
})();
