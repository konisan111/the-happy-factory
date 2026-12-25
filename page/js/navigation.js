(() => {
  function initNavigation() {
    const nav = document.querySelector('nav');
    const burger = nav.querySelector('.burger');

    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
    };

    burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));

    addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setOpen(false);
    });
  }

  Object.assign(window.HappyFactory, { initNavigation });
})();
