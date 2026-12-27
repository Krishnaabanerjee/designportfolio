// About page: the journey's wavy line and the hobby tags
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wrap = document.getElementById('abSteps');
  const steps = Array.from(wrap.querySelectorAll('.ab-step'));
  const chips = document.getElementById('abChips');
  if (reduced) return;

  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, cls) => {
    const el = document.createElementNS(NS, tag);
    el.setAttribute('class', cls);
    return el;
  };
  wrap.classList.add('is-wave');
  const svg = svgEl('svg', 'ab-wave');
  svg.setAttribute('aria-hidden', 'true');
  const ghost = svgEl('path', 'ab-wave-ghost');
  const ink = svgEl('path', 'ab-wave-ink');
  const dots = steps.map(() => svgEl('circle', 'ab-wave-dot'));
  const halo = svgEl('circle', 'ab-wave-halo');
  const pen = svgEl('circle', 'ab-wave-pen');
  dots.forEach((d) => d.setAttribute('r', 7));
  halo.setAttribute('r', 14);
  pen.setAttribute('r', 6);
  svg.append(ghost, ink, ...dots, halo, pen);
  wrap.prepend(svg);

  let total = 0, table = [], nodes = [], goal = 0, shown = 0, ticking = false;

  function layout() {
    const W = wrap.clientWidth;
    const H = wrap.offsetHeight;
    const phone = window.innerWidth <= 768;
    // Each step pulls the line toward its own side (offsets ignore the rise-in motion)
    nodes = steps.map((s, i) => {
      const title = s.querySelector('h3');
      let y = title.offsetHeight / 2;
      for (let el = title; el && el !== wrap; el = el.offsetParent) y += el.offsetTop;
      const x = phone ? (i % 2 ? 26 : 8) : W / 2 + (i % 2 ? 72 : -72);
      return [x, y];
    });
    const first = nodes[0], last = nodes[nodes.length - 1];
    let d = `M ${phone ? 17 : W / 2} 0 C ${phone ? 17 : W / 2} ${first[1] * 0.5}, ${first[0]} ${first[1] * 0.5}, ${first[0]} ${first[1]}`;
    for (let i = 1; i < nodes.length; i++) {
      const [x0, y0] = nodes[i - 1], [x1, y1] = nodes[i];
      const bend = (y1 - y0) * 0.55;
      d += ` C ${x0} ${y0 + bend}, ${x1} ${y1 - bend}, ${x1} ${y1}`;
    }
    const tail = Math.max(last[1] + 40, H);
    d += ` C ${last[0]} ${(last[1] + tail) / 2}, ${phone ? 17 : W / 2} ${(last[1] + tail) / 2}, ${phone ? 17 : W / 2} ${tail}`;

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    ghost.setAttribute('d', d);
    ink.setAttribute('d', d);
    total = ink.getTotalLength();
    ink.style.strokeDasharray = `${total} ${total}`;
    dots.forEach((c, i) => { c.setAttribute('cx', nodes[i][0]); c.setAttribute('cy', nodes[i][1]); });

    // Lookup from height to distance along the line
    table = [];
    let low = 0;
    for (let l = 0; l <= total; l += 4) {
      low = Math.max(low, ink.getPointAtLength(l).y);
      table.push([low, l]);
    }
    table.push([H + 1, total]);
    measure();
    shown = goal;
    paint();
  }

  function lengthAt(y) {
    let lo = 0, hi = table.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (table[mid][0] < y) lo = mid + 1; else hi = mid;
    }
    return table[lo][1];
  }

  function measure() {
    const tip = window.innerHeight * 0.55 - wrap.getBoundingClientRect().top;
    goal = lengthAt(Math.max(0, tip));
  }

  function paint() {
    ink.style.strokeDashoffset = (total - shown).toFixed(1);
    const p = ink.getPointAtLength(shown);
    const visible = shown > 1 ? 1 : 0;
    [pen, halo].forEach((c) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.style.opacity = visible; });
    nodes.forEach((n, i) => {
      const on = p.y >= n[1] - 2;
      dots[i].classList.toggle('is-on', on);
      steps[i].classList.toggle('is-past', on);
    });
  }

  // Ease toward the scroll position so the line glides
  function tick() {
    shown += (goal - shown) * 0.1;
    if (Math.abs(goal - shown) < 0.5) shown = goal;
    paint();
    if (shown !== goal) requestAnimationFrame(tick);
    else ticking = false;
  }
  function onScroll() {
    measure();
    if (!ticking) { ticking = true; requestAnimationFrame(tick); }
  }

  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 120); });
  window.addEventListener('scroll', onScroll, { passive: true });
  if (document.fonts) document.fonts.ready.then(layout);
  layout();

  // Steps rise in softly as they enter the screen
  wrap.classList.add('is-armed');
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-seen'); seen.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  steps.forEach((s) => seen.observe(s));

  chips.classList.add('is-armed');
  new IntersectionObserver(([e], io) => {
    if (e.isIntersecting) { chips.classList.add('is-in'); io.disconnect(); }
  }, { threshold: 0.3 }).observe(chips);
})();
