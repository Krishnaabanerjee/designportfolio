/* Creative lab page: the experiment screen, doodle strip, photo drift,
   concept previews and the image viewer. */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Experiments: cards float in once, play only while on screen, lean with the pointer */
  const stage = document.getElementById('clStage');
  const clips = Array.from(stage.querySelectorAll('video'));
  stage.classList.add('cl-armed');
  new IntersectionObserver(([e]) => {
    stage.classList.toggle('is-in', e.isIntersecting || stage.classList.contains('is-in'));
    clips.forEach((v) => (e.isIntersecting && !reduced ? v.play().catch(() => {}) : v.pause()));
  }, { threshold: 0.25 }).observe(stage);
  if (!reduced) {
    const section = stage.closest('section');
    section.addEventListener('pointermove', (e) => {
      const r = section.getBoundingClientRect();
      stage.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      stage.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }

  /* Doodles: two rows drift in opposite directions as the section scrolls past */
  const drifts = document.getElementById('clDrifts');
  const rows = Array.from(drifts.querySelectorAll('.cl-drift'));
  function sweep() {
    const r = drifts.getBoundingClientRect();
    // 0 as the rows rise into view, 1 as they leave at the top
    const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
    rows.forEach((row) => {
      const travel = Math.max(0, row.scrollWidth - window.innerWidth);
      const x = Number(row.dataset.dir) > 0 ? -p * travel : (p - 1) * travel;
      row.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    });
  }
  if (!reduced) {
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('resize', sweep);
    drifts.querySelectorAll('img').forEach((im) => { if (!im.complete) im.addEventListener('load', sweep); });
    sweep();
  }

  /* Photography: each column drifts at its own pace */
  const columns = document.querySelector('.cl-columns');
  const cols = Array.from(columns.children);
  const wide = window.matchMedia('(min-width: 641px)');
  function drift() {
    const r = columns.getBoundingClientRect();
    const off = r.top + r.height / 2 - window.innerHeight / 2;
    cols.forEach((c) => {
      c.style.transform = wide.matches && !reduced ? `translateY(${(off * Number(c.dataset.speed)).toFixed(1)}px)` : '';
    });
  }
  window.addEventListener('scroll', drift, { passive: true });
  window.addEventListener('resize', drift);
  drift();

  /* Concepts: a preview follows the pointer */
  const float = document.getElementById('clFloat');
  document.body.appendChild(float);
  document.querySelectorAll('.cl-list-preview .cl-row').forEach((row) => {
    row.addEventListener('pointerenter', () => { float.src = row.dataset.preview; float.classList.add('is-on'); });
    row.addEventListener('pointerleave', () => float.classList.remove('is-on'));
    row.addEventListener('pointermove', (e) => {
      const x = Math.min(e.clientX + 32, window.innerWidth - float.offsetWidth - 24);
      float.style.transform = `translate(${x}px, ${e.clientY - float.offsetHeight / 2}px)`;
    });
  });
  window.addEventListener('scroll', () => float.classList.remove('is-on'), { passive: true });

  /* Posters: the section holds still and scrolling slides them across */
  const hsec = document.getElementById('posters');
  const pin = document.getElementById('clPin');
  const track = document.getElementById('clTrack');
  const prog = document.getElementById('clProg');
  const posters = Array.from(track.querySelectorAll('.cl-poster'));
  let travel = 0;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  function measure() {
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    pin.style.height = `${window.innerHeight + travel}px`;
    slide();
  }
  function slide() {
    const p = clamp01(-pin.getBoundingClientRect().top / Math.max(1, pin.offsetHeight - window.innerHeight));
    track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px, 0, 0)`;
    prog.style.transform = `scaleX(${p.toFixed(3)})`;
    const mid = window.innerWidth / 2;
    posters.forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / window.innerWidth);
      el.style.transform = `scale(${(1 - d * 0.22).toFixed(3)})`;
      el.style.opacity = (1 - d * 0.55).toFixed(2);
    });
  }
  if (!reduced) {
    hsec.classList.add('is-pinned');
    window.addEventListener('scroll', slide, { passive: true });
    window.addEventListener('resize', measure);
    posters.forEach((el) => { const im = el.querySelector('img'); if (!im.complete) im.addEventListener('load', measure); });
    measure();
  }

  /* Writing: scroll lifts a stacked deck into view, then fans it out */
  const deck = document.getElementById('clDeck');
  const cards = Array.from(deck.querySelectorAll('.cl-post'));
  const single = window.matchMedia('(max-width: 768px)');
  const unit = (v) => Math.min(1, Math.max(0, v));
  const soft = (t) => 1 - Math.pow(1 - t, 3);
  const FAN = [-5, 0, 5];   // resting tilt of each card
  const PILE = [-13, 3, 11]; // tilt while still stacked

  function deal() {
    const vh = window.innerHeight;
    const top = deck.getBoundingClientRect().top;
    const p = unit((vh - top) / (vh * 0.62));
    const open = soft(unit((p - 0.4) / 0.6));
    const middle = deck.clientWidth / 2;
    cards.forEach((card, i) => {
      if (single.matches) {
        // One column: each card swings up into place on its own
        const t = soft(unit((vh - (top + card.offsetTop)) / (vh * 0.45)));
        card.style.transform = `translateY(${((1 - t) * 80).toFixed(1)}px) rotate(${((1 - t) * PILE[i] + t * FAN[i] * 0.4).toFixed(2)}deg)`;
        card.style.opacity = unit(t * 2).toFixed(2);
        return;
      }
      const rise = soft(unit(p / 0.45));
      const dx = (middle - card.offsetLeft - card.offsetWidth / 2) * (1 - open);
      const dy = (1 - rise) * 260 + open * (i === 1 ? 0 : 22);
      const turn = PILE[i] * (1 - open) + FAN[i] * open;
      card.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${(0.86 + 0.14 * rise).toFixed(3)})`;
      card.style.opacity = unit(rise * 2).toFixed(2);
    });
    deck.classList.toggle('is-stacked', !single.matches && open < 0.85);
  }
  if (!reduced) {
    window.addEventListener('scroll', deal, { passive: true });
    window.addEventListener('resize', deal);
    deal();
  }

  /* Image viewer */
  const box = document.getElementById('clLightbox');
  const big = document.getElementById('clLightImg');
  let set = [];
  let at = 0;
  let opener = null;

  const show = (i) => {
    at = (i + set.length) % set.length;
    big.src = set[at].dataset.full;
    big.alt = set[at].querySelector('img').alt;
  };
  const open = (btn) => {
    opener = btn;
    set = Array.from(document.querySelectorAll(`.cl-open[data-group="${btn.dataset.group}"]`));
    show(set.indexOf(btn));
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    box.querySelector('.cl-close').focus();
  };
  const close = () => {
    box.hidden = true;
    document.body.style.overflow = '';
    if (opener) opener.focus({ preventScroll: true });
  };

  document.querySelectorAll('.cl-open').forEach((b) => b.addEventListener('click', () => open(b)));
  document.getElementById('clAllPhotos').addEventListener('click', (e) => {
    open(document.querySelector('.cl-open[data-group="photos"]'));
    opener = e.currentTarget;
  });
  box.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    const act = btn ? btn.dataset.act : (e.target === box ? 'close' : null);
    if (act === 'close') close();
    if (act === 'prev') show(at - 1);
    if (act === 'next') show(at + 1);
  });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'Tab') {
      const f = Array.from(box.querySelectorAll('button'));
      const next = (f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + f.length) % f.length;
      e.preventDefault();
      f[next].focus();
    }
  });
})();
