/* Home page header: transparent while over the hero, solid once you scroll */
(function () {
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero-section');
  if (!header || !hero) return;

  header.classList.add('header--over-hero');

  function update() {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();
