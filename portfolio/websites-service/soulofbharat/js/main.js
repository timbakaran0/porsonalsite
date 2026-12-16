/**
 * INCREDIBLE INDIA - MAIN JAVASCRIPT (js/main.js)
 * Vanilla JavaScript (ES6) for Navbar, Mobile Menu, Scroll Reveal, Parallax & UI
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initParallax();
  initBackToTop();
  initImageFallbacks();
});

/**
 * 1. Fixed Navbar on Scroll
 */
function initNavbar() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Initial check
}

/**
 * 2. Mobile Menu & Accessible Drawer
 */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.nav-hamburger');
  const menu = document.querySelector('.nav-menu');
  const overlay = document.querySelector('.mobile-overlay');
  const dropdownTriggers = document.querySelectorAll('.nav-item.has-dropdown > .nav-link');

  if (!toggleBtn || !menu || !overlay) return;

  const openMenu = () => {
    toggleBtn.setAttribute('aria-expanded', 'true');
    menu.classList.add('is-active');
    overlay.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    
    // Focus first link in drawer
    const firstLink = menu.querySelector('a');
    if (firstLink) firstLink.focus();
  };

  const closeMenu = () => {
    toggleBtn.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-active');
    overlay.classList.remove('is-active');
    document.body.style.overflow = '';
    toggleBtn.focus();
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  overlay.addEventListener('click', closeMenu);

  // Close with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (menu.classList.contains('is-active')) {
        closeMenu();
      }
      // Close open desktop dropdowns
      document.querySelectorAll('.nav-dropdown.is-open').forEach(d => d.classList.remove('is-open'));
    }
  });

  // Mobile Accordion toggle for States & Categories
  dropdownTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      // In mobile view (< 900px), click expands accordion
      if (window.innerWidth <= 900) {
        e.preventDefault();
        const parent = trigger.closest('.nav-item');
        const dropdown = parent.querySelector('.nav-dropdown');
        if (dropdown) {
          const isOpen = dropdown.classList.toggle('accordion-open');
          trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        }
      }
    });
  });

  // Trap focus inside mobile menu when active
  menu.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('is-active') || e.key !== 'Tab') return;

    const focusables = menu.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}

/**
 * 3. Scroll Reveal via IntersectionObserver
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length === 0) return;

  // Reduced motion preference check
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealElements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  if (!('IntersectionObserver' in window)) {
    // Fallback if browser lacks observer support
    revealElements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.02,
    rootMargin: '0px 0px -10px 0px'
  });

  revealElements.forEach(el => observer.observe(el));
}

/**
 * 4. Subtle Parallax for Desktop Hero
 */
function initParallax() {
  const heroImage = document.querySelector('.hero-parallax img');
  if (!heroImage) return;

  // Disable on reduced motion or screen width < 1024px
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 1024) {
    return;
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        if (scrolled < window.innerHeight) {
          heroImage.style.transform = `translateY(${scrolled * 0.25}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/**
 * 5. Back to Top Button
 */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      btn.classList.add('is-visible');
    } else {
      btn.classList.remove('is-visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * 6. Image Loading & Robust Fallbacks
 */
function initImageFallbacks() {
  const imgs = document.querySelectorAll('img');
  imgs.forEach(img => {
    // Soft fade-in on load
    if (img.complete) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('loaded'));
    }

    // Graceful fallback on broken image
    img.addEventListener('error', function() {
      const altText = this.getAttribute('alt') || 'India Tourism Landmark';
      const fallbackDiv = document.createElement('div');
      fallbackDiv.className = 'img-fallback';
      fallbackDiv.innerHTML = `<span>${altText}</span>`;
      
      if (this.parentNode) {
        this.parentNode.replaceChild(fallbackDiv, this);
      }
    });
  });
}
