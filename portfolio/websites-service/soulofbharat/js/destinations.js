/**
 * INCREDIBLE INDIA - DESTINATIONS SEARCH & FILTER (js/destinations.js)
 * Debounced search and chip filtering with aria-live announcements
 */

class DestinationsFilter {
  constructor() {
    this.container = document.querySelector('.destinations-section');
    if (!this.container) return;

    this.searchInput = document.querySelector('#dest-search');
    this.stateChips = document.querySelectorAll('[data-filter-group="state"] .filter-chip');
    this.categoryChips = document.querySelectorAll('[data-filter-group="category"] .filter-chip');
    this.cards = document.querySelectorAll('.dest-card');
    this.statusRegion = document.querySelector('#dest-status');
    this.emptyState = document.querySelector('#dest-empty');

    this.activeState = 'all';
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.debounceTimer = null;

    this.init();
  }

  init() {
    // Search input listener (debounced by 150ms)
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          this.searchQuery = e.target.value.trim().toLowerCase();
          this.filterCards();
        }, 150);
      });
    }

    // State chip listeners
    this.stateChips.forEach(chip => {
      chip.addEventListener('click', () => {
        this.stateChips.forEach(c => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        this.activeState = chip.getAttribute('data-value');
        this.filterCards();
      });
    });

    // Category chip listeners
    this.categoryChips.forEach(chip => {
      chip.addEventListener('click', () => {
        this.categoryChips.forEach(c => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        this.activeCategory = chip.getAttribute('data-value');
        this.filterCards();
      });
    });

    this.filterCards();
  }

  filterCards() {
    let visibleCount = 0;

    this.cards.forEach(card => {
      const cardName = (card.getAttribute('data-name') || '').toLowerCase();
      const cardState = (card.getAttribute('data-state') || '').toLowerCase();
      const cardCategory = (card.getAttribute('data-category') || '').toLowerCase();
      const cardDesc = (card.getAttribute('data-desc') || '').toLowerCase();

      // State match
      const stateMatch = (this.activeState === 'all' || cardState === this.activeState.toLowerCase());

      // Category match
      const catMatch = (this.activeCategory === 'all' || cardCategory === this.activeCategory.toLowerCase());

      // Search query match
      const searchMatch = !this.searchQuery || 
        cardName.includes(this.searchQuery) || 
        cardState.includes(this.searchQuery) || 
        cardCategory.includes(this.searchQuery) ||
        cardDesc.includes(this.searchQuery);

      if (stateMatch && catMatch && searchMatch) {
        card.style.display = '';
        card.style.opacity = '1';
        visibleCount++;
      } else {
        card.style.display = 'none';
        card.style.opacity = '0';
      }
    });

    // Update live region
    if (this.statusRegion) {
      this.statusRegion.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'place' : 'places'}`;
    }

    // Toggle empty state
    if (this.emptyState) {
      if (visibleCount === 0) {
        this.emptyState.classList.add('is-visible');
      } else {
        this.emptyState.classList.remove('is-visible');
      }
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DestinationsFilter();
});
