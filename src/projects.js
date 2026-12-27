/* Selected Work: scroll reveal + cursor spotlight for project cards */
(function () {
  const grid = document.querySelector('.projects-grid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.project-card'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Staggered reveal as cards enter the viewport
  if ('IntersectionObserver' in window && !reduceMotion) {
    grid.classList.add('reveal-ready');

    // Cards sharing a row get a small stagger (left first, then right)
    const gridRect = grid.getBoundingClientRect();
    cards.forEach((card) => {
      const isRight = card.getBoundingClientRect().left > gridRect.left + gridRect.width / 3;
      card.style.setProperty('--reveal-delay', isRight ? '0.15s' : '0s');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const card = entry.target;
          card.classList.add('is-visible');
          observer.unobserve(card);
          // Once revealed, drop the slow reveal transition so the stack effect tracks scroll exactly
          setTimeout(() => card.classList.add('reveal-done'), 1300);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    cards.forEach((card) => observer.observe(card));
  }

  // 2. Sticky stack: each item pins near the top, and settles back
  //    (shrinks + darkens) as the next one slides up over it.
  //    Desktop stacks whole rows; one-column layouts stack single cards.
  const stacks = Array.from(grid.querySelectorAll(':scope > .project-stack'));
  const SETTLE_SCALE = 0.05;   // shrink to 95%
  const SETTLE_DIM = 0.12;     // darken slightly (stays opaque, so cards behind never show through)
  let items = stacks;

  function resetStyles(el) {
    el.style.scale = '';
    el.style.removeProperty('--dim');
    el.style.removeProperty('--i');
    el.classList.remove('stack-static');
  }

  function setupStack() {
    stacks.forEach(resetStyles);
    cards.forEach(resetStyles);
    items = stacks;
    items.forEach((el, i) => {
      el.style.setProperty('--i', i);
      // Anything taller than the space below its pin point can't be read while
      // stuck, so it scrolls normally instead.
      const top = parseFloat(getComputedStyle(el).top) || 0;
      if (el.offsetHeight + top > window.innerHeight) el.classList.add('stack-static');
    });
    updateStack();
  }

  function updateStack() {
    const vh = window.innerHeight;
    const start = vh * 0.85;   // next item's top enters the lower part of the screen
    const end = vh * 0.2;      // ...and has nearly covered this one
    items.forEach((el, i) => {
      const next = items[i + 1];
      if (!next || reduceMotion || el.classList.contains('stack-static')) return;
      const nextTop = next.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (start - nextTop) / (start - end)));
      if (p === 0) {
        el.style.scale = '';
        el.style.removeProperty('--dim');
      } else {
        el.style.scale = String(1 - SETTLE_SCALE * p);
        el.style.setProperty('--dim', (SETTLE_DIM * p).toFixed(3));
      }
    });
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateStack(); ticking = false; });
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setupStack, 150);
  });
  window.addEventListener('load', setupStack);
  setupStack();

  // 3. Lime spotlight that follows the cursor inside each card
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
})();

/* What I bring: staggered fade-up as the cards enter the viewport */
(function () {
  const grid = document.querySelector('.bring-grid');
  if (!grid || !('IntersectionObserver' in window)) return;
  const cards = grid.querySelectorAll('.bring-card');
  grid.classList.add('reveal-ready');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  cards.forEach((card) => io.observe(card));
})();
