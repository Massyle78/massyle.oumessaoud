const TOGGLE_KEY = '`';

const isTyping = (el) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/** Easter egg: press ` (outside form fields) to toggle a fake terminal; Escape closes it. */
export function initTerminal() {
  const terminal = document.getElementById('terminal');
  const closeButton = terminal?.querySelector('.terminal__close');
  if (!terminal || !closeButton) return;

  let returnFocus = null;

  const open = () => {
    returnFocus = document.activeElement;
    terminal.hidden = false;
    closeButton.focus();
  };

  const close = () => {
    terminal.hidden = true;
    if (returnFocus instanceof HTMLElement) returnFocus.focus();
  };

  document.addEventListener('keydown', (event) => {
    if (event.key === TOGGLE_KEY && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target)) {
      event.preventDefault();
      if (terminal.hidden) open();
      else close();
    } else if (event.key === 'Escape' && !terminal.hidden) {
      close();
    }
  });

  closeButton.addEventListener('click', close);
}
