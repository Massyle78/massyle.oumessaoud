const STORAGE_KEY = 'theme';
const root = document.documentElement;

/** Current theme; the saved value is applied by an inline script in <head> to avoid a flash. */
export const currentTheme = () => root.dataset.theme;

export function initThemeToggle() {
  const toggle = document.querySelector('.theme-toggle');
  if (!toggle) return;

  const sync = () => toggle.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
  sync();

  toggle.addEventListener('click', () => {
    root.dataset.theme = currentTheme() === 'dark' ? 'light' : 'dark';
    sync();
    try {
      localStorage.setItem(STORAGE_KEY, currentTheme());
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this visit.
    }
  });
}
