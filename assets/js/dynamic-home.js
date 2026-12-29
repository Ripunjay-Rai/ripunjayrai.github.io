(() => {
  "use strict";
  const root = document.querySelector(".rr-home");
  if (!root) return;

  // Rotating research keywords in the hero.
  const role = root.querySelector("#rr-typed-role");
  const roles = ["density functional theory", "machine-learning potentials", "metal-cluster modelling", "atomistic simulations"];
  let roleIndex = 0;
  if (role && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.setInterval(() => {
      role.style.opacity = "0";
      window.setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        role.textContent = roles[roleIndex];
        role.style.opacity = "1";
      }, 220);
    }, 2600);
    role.style.transition = "opacity .22s ease";
  }

  // Research-topic filters.
  const filters = [...root.querySelectorAll(".rr-filter")];
  const cards = [...root.querySelectorAll(".rr-research-card")];
  const empty = root.querySelector("#rr-filter-empty");
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      filters.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      let visible = 0;
      cards.forEach((card) => {
        const show = selected === "all" || card.dataset.category === selected;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
    });
  });

  // Reveal sections as they enter the viewport.
  const revealItems = root.querySelectorAll(".rr-reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Reading progress and current year.
  const progress = root.querySelector("#rr-scroll-progress-bar");
  const year = root.querySelector("#rr-current-year");
  if (year) year.textContent = new Date().getFullYear();
  let ticking = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = amount + "%";
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();
})();