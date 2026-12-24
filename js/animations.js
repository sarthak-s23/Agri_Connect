/* ==========================================================================
   AgriConnect — Animations (Scroll Reveals, Counters, Reduced Motion)
   ========================================================================== */
(function (global) {
  'use strict';

  let revealObserver = null;
  let counterObserver = null;

  function prefersReduced() {
    const manual = global.AgriStorage ? global.AgriStorage.getReducedMotion() : false;
    const osPref = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !!(manual || osPref);
  }

  function applyReducedMotionClass() {
    const manual = global.AgriStorage ? global.AgriStorage.getReducedMotion() : false;
    document.documentElement.classList.toggle('reduced-motion', !!manual);
    if (prefersReduced()) {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('revealed'));
    }
  }

  function animateCounter(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    const target = Number(el.getAttribute('data-counter') || 0);
    const suffix = el.getAttribute('data-counter-suffix') || '';

    if (prefersReduced() || !window.requestAnimationFrame) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 900;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }
    requestAnimationFrame(step);
  }

  function observeElements(root = document) {
    applyReducedMotionClass();

    const reveals = root.querySelectorAll('[data-reveal]:not(.revealed)');
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('revealed'));
    } else {
      if (!revealObserver) {
        revealObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
      }
      reveals.forEach((el) => revealObserver.observe(el));
    }

    const counters = root.querySelectorAll('[data-counter]:not([data-counted="1"])');
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      counters.forEach((el) => animateCounter(el));
    } else {
      if (!counterObserver) {
        counterObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.35 });
      }
      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  function setReducedMotion(enabled) {
    global.AgriStorage.setReducedMotion(enabled);
    applyReducedMotionClass();
    document.dispatchEvent(new CustomEvent('agri:motionchange', { detail: { reduced: !!enabled } }));
  }

  global.AgriAnimations = {
    prefersReduced,
    applyReducedMotionClass,
    observeElements,
    animateCounter,
    setReducedMotion
  };
})(window);
