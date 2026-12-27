/* Events & experiences: pinned colour slides. Scroll drives the slide change
   and the drift of the two big words (they move apart as you scroll). */
(function () {
  const section = document.querySelector('.events-section');
  if (!section) return;

  const slides = Array.from(section.querySelectorAll('.ev-slide'));
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const n = slides.length;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let active = -1;
  let ticking = false;
  let prevTimer;

  function setActive(i) {
    if (i === active) return;
    const old = slides[active];
    section.dataset.dir = i > active ? 'down' : 'up';
    clearTimeout(prevTimer);
    slides.forEach((s) => s.classList.remove('is-prev'));
    if (old) {
      old.classList.add('is-prev');
      prevTimer = setTimeout(() => old.classList.remove('is-prev'), 700);
    }
    active = i;
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.inert = k !== i;
    });
  }

  function update() {
    ticking = false;
    if (!motion.matches) {
      section.classList.remove('is-pinned');
      slides.forEach((s) => { s.inert = false; s.style.removeProperty('--t'); });
      return;
    }
    section.classList.add('is-pinned');
    const rect = section.getBoundingClientRect();
    // Arrival: eases from 0 (just entering) to 1 (filling the screen)
    const a = clamp(1 - rect.top / window.innerHeight);
    section.style.setProperty('--in', (a * a * (3 - 2 * a)).toFixed(4));
    const p = clamp(-rect.top / (rect.height - window.innerHeight));
    const raw = p * n;
    const i = Math.min(n - 1, Math.floor(raw));
    const t = clamp(raw - i);
    setActive(i);
    slides[i].style.setProperty('--t', t.toFixed(4));
  }

  function request() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  motion.addEventListener('change', request);
  update();
  update();
})();
