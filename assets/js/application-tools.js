(function () {
  'use strict';
  const printButton = document.getElementById('rr-print-cv');
  if (printButton) printButton.addEventListener('click', () => window.print());

  const tools = document.querySelector('.rr-publication-tools');
  if (!tools) return;
  const search = document.getElementById('rr-pub-search');
  const year = document.getElementById('rr-pub-year');
  const status = document.getElementById('rr-pub-status');
  const empty = document.getElementById('rr-pub-empty');
  const cards = Array.from(document.querySelectorAll('.rr-pub-card[data-year]'));
  function filter() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    cards.forEach(card => {
      const body = card.textContent.toLowerCase();
      const show = (year.value === 'all' || year.value === card.dataset.year) &&
        terms.every(term => body.includes(term));
      card.hidden = !show;
      if (show) count++;
    });
    status.textContent = count + (count === 1 ? ' publication' : ' publications');
    empty.hidden = count !== 0;
  }
  search.addEventListener('input', filter);
  year.addEventListener('change', filter);
  tools.hidden = false;
  filter();
  document.querySelectorAll('.rr-copy-doi').forEach(button => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    button.hidden = false;
    button.setAttribute('aria-live', 'polite');
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(button.dataset.doi);
        button.textContent = 'DOI copied';
      } catch (_) {
        button.textContent = 'Copy unavailable';
      }
      timer = setTimeout(() => { button.textContent = 'Copy DOI'; }, 1800);
    });
  });
})();
