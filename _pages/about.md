---
permalink: /
title: "Ripunjay Rai | Computational Materials Science"
layout: landing
author_profile: false
redirect_from:
  - /about/
  - /about.html
---

<link rel="stylesheet" href="{{ '/assets/css/dynamic-home.css' | relative_url }}?v=6">

<div class="rr-home">
  <div class="rr-scroll-progress" aria-hidden="true"><span id="rr-scroll-progress-bar"></span></div>

  <section class="rr-hero">
    <div class="rr-hero-copy">
      <p class="rr-eyebrow"><span class="rr-status-dot"></span> Computational Materials Science · Bengaluru, India</p>
      <h1>Ripunjay <span>Rai</span></h1>
      <p class="rr-lead">I explore materials and atomic-scale systems through <strong id="rr-typed-role">density functional theory</strong><span class="rr-cursor" aria-hidden="true">|</span></p>
      <p class="rr-intro">I am a physicist working at the intersection of first-principles simulations, atomistic modelling, and machine learning. My current research focuses on machine-learning interatomic potentials for metal clusters.</p>
      <div class="rr-actions">
        <a class="rr-button rr-button-primary" href="{{ '/portfolio/' | relative_url }}">Explore research <span aria-hidden="true">↗</span></a>
        <a class="rr-button rr-button-quiet" href="{{ '/cv/' | relative_url }}">View CV</a>
      </div>
      <div class="rr-social-row">
        <a href="https://orcid.org/0009-0009-6017-8242" target="_blank" rel="noopener noreferrer"><i class="fab fa-orcid rr-social-icon rr-social-orcid" aria-hidden="true"></i>ORCID</a>
        <a href="https://www.linkedin.com/in/ripunjay-rai-5aa950188" target="_blank" rel="noopener noreferrer"><i class="fab fa-linkedin rr-social-icon rr-social-linkedin" aria-hidden="true"></i>LinkedIn</a>
        <a href="https://github.com/Ripunjay-Rai" target="_blank" rel="noopener noreferrer"><i class="fab fa-github rr-social-icon rr-social-github" aria-hidden="true"></i>GitHub</a>
        <a href="mailto:riounjayrai1542@gmail.com"><i class="fas fa-envelope rr-social-icon rr-social-email" aria-hidden="true"></i>Email</a>
      </div>
    </div>
    <figure class="rr-hero-visual rr-energy-figure">
      <div class="rr-science-title"><div><h2>Potential-energy landscape</h2><p>Explore a model of competing energy minima.</p></div><span class="rr-live-dot" aria-hidden="true"></span></div>
      <div class="rr-canvas-wrap">
        <canvas id="rr-energy-canvas" class="rr-science-canvas" aria-label="Three-dimensional illustrative energy landscape with multiple basins. Drag to rotate." role="img">A model potential-energy surface with multiple energy minima.</canvas>
      </div>
      <div class="rr-energy-key"><span>Lower E</span><span class="rr-energy-gradient" aria-hidden="true"></span><span>Higher E</span></div>
      <figcaption class="rr-science-bottom"><span>Model surface · arbitrary units</span><button type="button" class="rr-science-button" id="rr-energy-toggle" aria-label="Pause surface rotation">Pause rotation</button></figcaption>
    </figure>
  </section>

  <section class="rr-section rr-simulation-section" aria-labelledby="rr-md-heading">
    <div class="rr-simulation-card">
      <figure class="rr-md-figure">
        <div class="rr-science-title"><div><h3>13-particle cluster</h3><p>Lennard–Jones molecular dynamics</p></div><span class="rr-live-dot" aria-hidden="true"></span></div>
        <div class="rr-canvas-wrap"><canvas id="rr-md-canvas" class="rr-science-canvas" aria-label="Interactive three-dimensional cluster of thirteen particles evolving under a Lennard-Jones potential. Drag to rotate." role="img">A three-dimensional molecular dynamics cluster visualization.</canvas></div>
        <div class="rr-md-stats"><div><span>Step</span><strong id="rr-md-step">0</strong></div><div><span>Potential U*</span><strong id="rr-md-energy">—</strong></div><div><span>Kinetic T*</span><strong id="rr-md-temp">—</strong></div></div>
        <figcaption class="rr-science-bottom"><span>Drag to rotate · reduced units</span><span class="rr-md-controls"><button type="button" class="rr-science-button" id="rr-md-toggle">Pause</button><button type="button" class="rr-science-button" id="rr-md-reset">Reset</button></span></figcaption>
      </figure>
      <div class="rr-md-copy">
        <span class="rr-md-kicker">ATOMIC-SCALE DYNAMICS</span>
        <h2 id="rr-md-heading">From energy landscapes to atomic motion.</h2>
        <p>Potential-energy minima reveal stable configurations. Molecular dynamics follows how atoms move under interatomic forces, offering a complementary view of structural stability and finite-temperature behaviour.</p>
        <p>Run this miniature simulation to see particles evolve using velocity Verlet integration. It is an illustrative Lennard–Jones model, not a calculated metal-cluster trajectory or a research result.</p>
        <label class="rr-speed-label" for="rr-md-speed">Playback speed <select id="rr-md-speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label>
        <a class="rr-simulation-link" href="{{ '/portfolio/' | relative_url }}">Explore my atomistic research <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>

  <section class="rr-section rr-about-section rr-reveal">
    <div class="rr-section-heading"><span>01</span><h2>About me</h2></div>
    <div class="rr-about-grid">
      <div>
        <p class="rr-section-lead">Understanding materials from the atom up.</p>
        <p>I completed my M.Sc. in Physics at the <strong>Central University of Punjab</strong>, with a CGPA of 7.95/10. I currently work as a Project Associate at the <strong>Centre for Nano and Material Sciences (CNMS), Jain (Deemed-to-be University), Bengaluru, India</strong>.</p>
        <p>My work combines density functional theory (DFT) with machine-learning methods to develop computationally efficient and reliable models of atomic interactions. I am particularly interested in structural stability, energetics, and the exploration of complex potential-energy landscapes.</p>
      </div>
      <aside class="rr-fact-card">
        <span class="rr-fact-label">CURRENT ROLE</span>
        <strong>Project Associate</strong>
        <span>Centre for Nano and Material Sciences</span>
        <span>Jain (Deemed-to-be University)</span>
        <span class="rr-fact-divider"></span>
        <span class="rr-fact-label">EDUCATION</span>
        <strong>M.Sc. Physics</strong>
        <span>Central University of Punjab</span>
      </aside>
    </div>
  </section>

  <section class="rr-section rr-research-section rr-reveal" id="research">
    <div class="rr-section-heading"><span>02</span><h2>Research interests</h2></div>
    <p class="rr-section-subtitle">Select a topic to explore the areas that shape my research.</p>
    <div class="rr-filter-row" role="group" aria-label="Filter research interests">
      <button class="rr-filter is-active" type="button" data-filter="all" aria-pressed="true">All topics</button>
      <button class="rr-filter" type="button" data-filter="machine-learning" aria-pressed="false">Machine learning</button>
      <button class="rr-filter" type="button" data-filter="first-principles" aria-pressed="false">First principles</button>
      <button class="rr-filter" type="button" data-filter="materials" aria-pressed="false">Materials</button>
    </div>
    <div class="rr-research-grid" id="rr-research-grid">
      <article class="rr-research-card" data-category="machine-learning">
        <span class="rr-card-index">R / 01</span><span class="rr-card-icon">⌘</span>
        <h3>Machine-learning interatomic potentials</h3>
        <p>Developing data-driven interatomic models informed by DFT for efficient atomistic simulations, with an emphasis on metal clusters.</p>
        <span class="rr-card-tag">MLIP · Atomistic modelling</span>
      </article>
      <article class="rr-research-card" data-category="first-principles">
        <span class="rr-card-index">R / 02</span><span class="rr-card-icon">∿</span>
        <h3>Density functional theory</h3>
        <p>First-principles investigation of structural stability, electronic properties, and energetics of materials and nanoscale systems.</p>
        <span class="rr-card-tag">DFT · Electronic structure</span>
      </article>
      <article class="rr-research-card" data-category="materials">
        <span class="rr-card-index">R / 03</span><span class="rr-card-icon">◇</span>
        <h3>Metal clusters and atomistic systems</h3>
        <p>Exploring atomic configurations, structural motifs, and energy landscapes in finite-size and multicomponent systems.</p>
        <span class="rr-card-tag">Clusters · Structure search</span>
      </article>
      <article class="rr-research-card" data-category="materials">
        <span class="rr-card-index">R / 04</span><span class="rr-card-icon">▱</span>
        <h3>Low-dimensional materials</h3>
        <p>First-principles studies of two-dimensional materials and van der Waals heterostructures, including interfacial and electronic properties.</p>
        <span class="rr-card-tag">2D materials · Interfaces</span>
      </article>
    </div>
    <p class="rr-filter-empty" id="rr-filter-empty" hidden>No topics match this filter.</p>
  </section>

  <section class="rr-section rr-method-section rr-reveal">
    <div class="rr-section-heading"><span>03</span><h2>How I work</h2></div>
    <p class="rr-section-subtitle">Connecting accurate calculations with scalable atomistic modelling.</p>
    <div class="rr-method-flow">
      <article class="rr-method-step rr-method-dft">
        <div class="rr-method-title"><span class="rr-method-number">01</span><h3>First-principles data</h3></div>
        <figure class="rr-method-figure">
          <div class="rr-canvas-wrap"><canvas id="rr-dft-canvas" class="rr-science-canvas" tabindex="0" role="img" aria-label="Rotatable schematic electron-density envelope around two atomic nuclei. Use arrow keys or drag to rotate.">Schematic electron density around two nuclei.</canvas></div>
          <figcaption><span>Electron-density model</span><button type="button" class="rr-science-button" id="rr-dft-toggle" aria-label="Pause electron-density animation">Pause</button></figcaption>
        </figure>
        <p>Generate reference structures, energies, and forces using density functional theory (DFT).</p>
        <div class="rr-method-key"><i class="rr-key-cyan"></i> Density envelope <i class="rr-key-gold"></i> Nuclei</div>
      </article>
      <div class="rr-method-connector" aria-hidden="true">→</div>
      <article class="rr-method-step rr-method-ml">
        <div class="rr-method-title"><span class="rr-method-number">02</span><h3>Machine learning</h3></div>
        <figure class="rr-method-figure">
          <div class="rr-canvas-wrap"><canvas id="rr-ml-canvas" class="rr-science-canvas" tabindex="0" role="img" aria-label="Rotatable atomic neighbourhood graph with animated message passing among nodes. Use arrow keys or drag to rotate.">Atomic neighbourhood graph and message passing.</canvas></div>
          <figcaption><span>Atomistic graph network</span><button type="button" class="rr-science-button" id="rr-ml-toggle" aria-label="Pause graph animation">Pause</button></figcaption>
        </figure>
        <p>Train and assess models that learn atomic interactions from reference data.</p>
        <div class="rr-method-key"><i class="rr-key-violet"></i> Neighbours <i class="rr-key-cyan"></i> Messages</div>
      </article>
      <div class="rr-method-connector" aria-hidden="true">→</div>
      <article class="rr-method-step rr-method-search">
        <div class="rr-method-title"><span class="rr-method-number">03</span><h3>Atomistic exploration</h3></div>
        <figure class="rr-method-figure">
          <div class="rr-canvas-wrap"><canvas id="rr-search-canvas" class="rr-science-canvas" tabindex="0" role="img" aria-label="Rotatable model energy surface with three candidates moving down the energy gradient towards local minima. Use arrow keys or drag to rotate.">Energy landscape with candidate relaxation paths.</canvas></div>
          <figcaption><span>Structure-search model</span><button type="button" class="rr-science-button" id="rr-search-toggle" aria-label="Pause structure-search animation">Pause</button></figcaption>
        </figure>
        <p>Apply validated models to study structures, stability, and materials behaviour.</p>
        <div class="rr-method-key"><i class="rr-key-gold"></i> Candidates <i class="rr-key-cyan"></i> Relaxation paths</div>
      </article>
    </div>
    <p class="rr-method-note">Drag each visual (or use arrow keys) to rotate. Illustrative models, not original research data.</p>
  </section>

  <section class="rr-contact-band rr-reveal">
    <div><span class="rr-eyebrow">LET'S CONNECT</span><h2>Interested in research or collaboration?</h2><p>Feel free to get in touch to discuss computational materials science, DFT, or machine-learning approaches for atomistic systems.</p></div>
    <a class="rr-button rr-button-primary" href="mailto:riounjayrai1542@gmail.com">Get in touch <span aria-hidden="true">↗</span></a>
  </section>

  <footer class="rr-home-footer"><span>© <span id="rr-current-year"></span> Ripunjay Rai</span><a href="#top">Back to top ↑</a></footer>
</div>

<script src="{{ '/assets/js/dynamic-home.js' | relative_url }}?v=3" defer></script>

<script src="{{ '/assets/js/science-visuals.js' | relative_url }}?v=2" defer></script>
