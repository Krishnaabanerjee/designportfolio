/* Creative Lab: the section pins, and scrolling sweeps a few pieces out
   from behind the heading in a short swirl. Each settles in its own spot,
   with plenty of room around the text, then floats gently. */
(function () {
  const section = document.querySelector('.lab-section');
  const stage = section && section.querySelector('.spiral');
  if (!stage) return;

  const tiles = Array.from(stage.querySelectorAll('.spiral-tile'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = window.matchMedia('(max-width: 640px)');
  const NAV = 90; // keep pieces below the fixed navigation bar
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  let visible = false;
  let frame = 0;

  function draw(time) {
    const rect = section.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(section).paddingTop) || 0;
    // Scroll distance the view stays pinned, between the two quiet margins
    const range = Math.max(1, section.offsetHeight - pad * 2 - stage.offsetHeight);
    // Starts as the text comes into view, a little before it pins
    const lead = window.innerHeight * 0.25;
    const p = reduced ? 1 : clamp((lead - rect.top - pad) / (range * 0.7 + lead));
    const halfW = stage.clientWidth / 2;
    const halfH = (stage.clientHeight - NAV) / 2;
    const small = phone.matches;
    const shown = tiles.filter((t) => !small || t.dataset.mx !== undefined);

    tiles.forEach((tile) => {
      const order = shown.indexOf(tile);
      if (order < 0) { tile.style.opacity = '0'; return; }
      const d = tile.dataset;
      const hx = parseFloat(small ? d.mx : d.x) * halfW;
      const hy = parseFloat(small ? d.my : d.y) * halfH;
      const tilt = parseFloat(d.r || 0);

      // Each piece leaves a moment after the one before it
      const t = ease(clamp((p - (order / shown.length) * 0.4) / 0.6));
      const swirl = (1 - t) * 1.6; // extra turn while it travels out
      const a = Math.atan2(hy, hx) + swirl;
      const r = Math.hypot(hx, hy) * t;
      const bob = reduced ? 0 : Math.sin(time / 1400 + order * 1.3) * 5 * t;
      const x = Math.cos(a) * r;
      const y = NAV / 2 + Math.sin(a) * r + bob;
      const s = 0.4 + 0.6 * t;

      tile.style.transform =
        `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) ` +
        `rotate(${(tilt * t + swirl * 30).toFixed(1)}deg) scale(${s.toFixed(3)})`;
      tile.style.opacity = t < 0.02 ? '0' : '1';
    });

    frame = visible ? requestAnimationFrame(draw) : 0;
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }).observe(section);

  draw(0);
})();
