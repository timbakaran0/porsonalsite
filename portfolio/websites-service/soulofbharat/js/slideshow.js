/**
 * INCREDIBLE INDIA - HERO SLIDESHOW (js/slideshow.js)
 * Cross-fade & Ken Burns zoom for home hero
 */

class HeroSlideshow {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    if (!this.container) return;

    this.slides = this.container.querySelectorAll('.hero-slide');
    this.dots = this.container.querySelectorAll('.hero-dot');
    this.currentIndex = 0;
    this.interval = 6000; // 6 seconds
    this.timer = null;
    this.isPaused = false;

    this.init();
  }

  init() {
    if (this.slides.length <= 1) return;

    // Dot click listeners
    this.dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        this.goToSlide(idx);
        this.resetTimer();
      });
    });

    // Pause on hover
    this.container.addEventListener('mouseenter', () => this.pause());
    this.container.addEventListener('mouseleave', () => this.resume());

    // Pause on keyboard focus
    this.container.addEventListener('focusin', () => this.pause());
    this.container.addEventListener('focusout', () => this.resume());

    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    });

    // Lazy load non-active slide images on idle
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => this.loadInactiveSlides());
    } else {
      setTimeout(() => this.loadInactiveSlides(), 1500);
    }

    this.startTimer();
  }

  loadInactiveSlides() {
    for (let i = 1; i < this.slides.length; i++) {
      const img = this.slides[i].querySelector('img[data-src]');
      if (img) {
        img.src = img.getAttribute('data-src');
        if (img.getAttribute('data-srcset')) {
          img.srcset = img.getAttribute('data-srcset');
        }
        img.removeAttribute('data-src');
        img.removeAttribute('data-srcset');
      }
    }
  }

  startTimer() {
    this.timer = setInterval(() => {
      if (!this.isPaused) {
        this.nextSlide();
      }
    }, this.interval);
  }

  resetTimer() {
    clearInterval(this.timer);
    this.startTimer();
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
  }

  nextSlide() {
    const nextIndex = (this.currentIndex + 1) % this.slides.length;
    this.goToSlide(nextIndex);
  }

  goToSlide(index) {
    if (index === this.currentIndex) return;

    // Handle immediate image load if slide not loaded yet
    const targetImg = this.slides[index].querySelector('img[data-src]');
    if (targetImg) {
      targetImg.src = targetImg.getAttribute('data-src');
      if (targetImg.getAttribute('data-srcset')) {
        targetImg.srcset = targetImg.getAttribute('data-srcset');
      }
      targetImg.removeAttribute('data-src');
      targetImg.removeAttribute('data-srcset');
    }

    // Toggle slide classes
    this.slides[this.currentIndex].classList.remove('is-active');
    this.slides[index].classList.add('is-active');

    // Update dots
    if (this.dots[this.currentIndex]) {
      this.dots[this.currentIndex].classList.remove('is-active');
      this.dots[this.currentIndex].setAttribute('aria-selected', 'false');
    }
    if (this.dots[index]) {
      this.dots[index].classList.add('is-active');
      this.dots[index].setAttribute('aria-selected', 'true');
    }

    this.currentIndex = index;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new HeroSlideshow('.hero-home');
});
