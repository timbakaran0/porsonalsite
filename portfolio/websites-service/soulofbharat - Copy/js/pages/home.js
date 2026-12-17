/**
 * INCREDIBLE INDIA - HOME PAGE JAVASCRIPT (js/pages/home.js)
 * Hero slideshow, dynamic landmark pill, animated stats counter, quick explorer, gallery filters
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. HERO SLIDESHOW & DYNAMIC LANDMARK PILL
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  const landmarkText = document.getElementById('hero-landmark-text');

  const landmarkData = [
    'Amber Fort, Jaipur • Rajasthan',
    'Taj Mahal, Agra • Uttar Pradesh (UNESCO)',
    'Alleppey Backwaters • Kerala',
    'The Ridge, Shimla • Himachal Pradesh',
    'Meenakshi Temple, Madurai • Tamil Nadu'
  ];

  let currentIndex = 0;
  let slideTimer = null;
  const SLIDE_DURATION = 6000;

  function showSlide(index) {
    if (!slides.length) return;
    
    // Normalize index
    currentIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const isActive = i === currentIndex;
      slide.classList.toggle('is-active', isActive);
      
      // Lazy load next image
      if (isActive) {
        const img = slide.querySelector('img');
        if (img && img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        if (img && img.dataset.srcset) {
          img.srcset = img.dataset.srcset;
          img.removeAttribute('data-srcset');
        }
      }
    });

    dots.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (landmarkText && landmarkData[currentIndex]) {
      landmarkText.style.opacity = '0';
      setTimeout(() => {
        landmarkText.textContent = landmarkData[currentIndex];
        landmarkText.style.opacity = '1';
      }, 200);
    }
  }

  function startSlideshow() {
    stopSlideshow();
    slideTimer = setInterval(() => {
      showSlide(currentIndex + 1);
    }, SLIDE_DURATION);
  }

  function stopSlideshow() {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      showSlide(i);
      startSlideshow();
    });
  });

  const heroSection = document.querySelector('.hero-home');
  if (heroSection) {
    heroSection.addEventListener('mouseenter', stopSlideshow);
    heroSection.addEventListener('mouseleave', startSlideshow);
    heroSection.addEventListener('focusin', stopSlideshow);
    heroSection.addEventListener('focusout', startSlideshow);
  }

  startSlideshow();

  // 3. ANIMATED STATS COUNTER
  const statsSection = document.querySelector('.stats-ribbon');
  const statNumbers = document.querySelectorAll('.stat-number');

  if (statsSection && statNumbers.length) {
    let animated = false;

    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          statNumbers.forEach((el) => {
            const target = parseInt(el.getAttribute('data-target') || '0', 10);
            const prefix = el.getAttribute('data-prefix') || '';
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 1600;
            const startTime = performance.now();

            function updateCounter(currentTime) {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              // Ease-out quad
              const easeOut = 1 - Math.pow(1 - progress, 3);
              const currentVal = Math.floor(easeOut * target);

              el.textContent = `${prefix}${currentVal.toLocaleString()}${suffix}`;

              if (progress < 1) {
                requestAnimationFrame(updateCounter);
              } else {
                el.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
              }
            }

            requestAnimationFrame(updateCounter);
          });
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    statsObserver.observe(statsSection);
  }

  // 4. INTERACTIVE GALLERY STRIP FILTERS
  const galleryFilters = document.querySelectorAll('.gallery-filter-btn');
  const galleryCards = document.querySelectorAll('.gallery-strip-card');

  if (galleryFilters.length && galleryCards.length) {
    galleryFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        galleryFilters.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        const filter = btn.getAttribute('data-filter') || 'all';

        galleryCards.forEach((card) => {
          const cat = card.getAttribute('data-category') || '';
          const inAll = card.getAttribute('data-in-all') === 'true';
          const match = (filter === 'all') ? inAll : cat.includes(filter);

          if (match) {
            card.style.display = 'block';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'scale(1)';
            }, 30);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 250);
          }
        });
      });
    });
  }
});
