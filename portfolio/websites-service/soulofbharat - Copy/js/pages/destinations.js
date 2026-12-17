/**
 * SOUL OF BHARAT - DESTINATIONS SEARCH & FILTER
 */
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('dest-search-input');
  const filterChips = document.querySelectorAll('.dest-chip');
  const destCards = document.querySelectorAll('.destination-card');
  const countEl = document.getElementById('dest-result-count');

  let activeTheme = 'all';
  let activeState = 'all';
  let searchTimer = null;

  function filterCards() {
    const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
    let visibleCount = 0;

    destCards.forEach(card => {
      const title = (card.getAttribute('data-title') || '').toLowerCase();
      const state = (card.getAttribute('data-state') || '').toLowerCase();
      const theme = (card.getAttribute('data-theme') || '').toLowerCase();
      const themes = (card.getAttribute('data-themes') || '').toLowerCase();
      const desc = (card.getAttribute('data-desc') || '').toLowerCase();

      const filterState = (activeState || 'all').toLowerCase();
      const filterTheme = (activeTheme || 'all').toLowerCase();

      const matchesSearch = !q || title.includes(q) || state.includes(q) || desc.includes(q);
      const matchesTheme = (filterTheme === 'all') ||
                           theme === filterTheme ||
                           theme.includes(filterTheme) ||
                           themes.includes(filterTheme);
      const matchesState = (filterState === 'all') ||
                           state === filterState ||
                           state.includes(filterState) ||
                           filterState.includes(state);

      if (matchesSearch && matchesTheme && matchesState) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} destination${visibleCount === 1 ? '' : 's'}`;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(filterCards, 150);
    });
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const type = chip.getAttribute('data-type');
      const val = chip.getAttribute('data-filter');

      // Update active state
      document.querySelectorAll(`.dest-chip[data-type="${type}"]`).forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');

      if (type === 'theme') activeTheme = val;
      if (type === 'state') activeState = val;

      filterCards();
    });
  });
});
