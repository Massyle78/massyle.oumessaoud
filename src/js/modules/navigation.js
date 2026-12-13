const SCROLLED_OFFSET = 50;

/** Nav border on scroll + accessible mobile menu (inert when closed, closes on Escape). */
export function initNavigation() {
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.nav__burger');
  const menu = document.getElementById('mobile-menu');

  if (nav) {
    const update = () => nav.classList.toggle('is-scrolled', window.scrollY > SCROLLED_OFFSET);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  if (!burger || !menu) return;

  const setOpen = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    document.body.classList.toggle('is-locked', open);
  };

  burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      burger.focus();
    }
  });
}
