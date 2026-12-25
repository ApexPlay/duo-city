// Hover text for the compact icons. One bubble serves every element with a data-hint: the first line is the name,
// the rest explains it. A mouse shows it by pointing, a keyboard by focus, and a finger by press and hold.
import { createHold } from './hold.js';

// Where the bubble goes, in screen pixels: centred above the icon, or under it when there is no room above.
export function placeHint(box, size, screen, gap = 6) {
  const left = Math.max(gap, Math.min(box.left + box.width / 2 - size.width / 2, screen.width - size.width - gap));
  const above = box.top - gap - size.height;
  return { left: Math.round(left), top: Math.round(above >= gap ? above : box.bottom + gap) };
}

// The bubble hangs from `root` itself, not from the icon, so a row that scrolls can't cut it off.
export function createHints(root) {
  const bubble = document.createElement('div');
  bubble.className = 'hint-bubble';
  bubble.setAttribute('aria-hidden', 'true'); // Screen readers get the same words from the icon's own labels.
  bubble.hidden = true;
  root.append(bubble);
  let anchor = null;
  let key = null;

  const hide = () => {
    anchor = null;
    bubble.hidden = true;
  };
  const place = () => {
    bubble.style.left = '0px'; // Measured at the left edge, where nothing squeezes it.
    const { left, top } = placeHint(anchor.getBoundingClientRect(), bubble.getBoundingClientRect(),
      { width: document.documentElement.clientWidth });
    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
  };
  const show = (element) => {
    anchor = element;
    key = element.dataset.hintKey;
    if (bubble.textContent !== element.dataset.hint) bubble.textContent = element.dataset.hint;
    bubble.hidden = false;
    place();
  };
  const hinted = (event) => event.target.closest?.('[data-hint]');

  const hold = createHold({ onHold: (element) => { show(element); return true; } });
  root.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    const element = hinted(event);
    if (element) { if (element !== anchor) show(element); } else if (anchor && !anchor.matches(':focus-visible')) hide();
  });
  root.addEventListener('pointerleave', (event) => { if (event.pointerType !== 'touch') hide(); });
  root.addEventListener('focusin', (event) => {
    const element = hinted(event);
    if (element && event.target.matches(':focus-visible')) show(element);
  });
  root.addEventListener('focusout', (event) => { if (event.target === anchor) hide(); });
  window.addEventListener('pointerdown', (event) => {
    hold.swallowClick(); // Forgets an older hold that no click followed.
    if (event.pointerType !== 'touch') return;
    hide();
    const element = hinted(event);
    if (element) hold.down(element, event.clientX, event.clientY);
  }, true);
  window.addEventListener('pointermove', (event) => hold.move(event.clientX, event.clientY));
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, hold.cancel);
  root.addEventListener('contextmenu', (event) => {
    if (hinted(event) && (hold.active() || !bubble.hidden)) event.preventDefault();
  });
  // Letting go after a hold only read the text, so it must not also press the button.
  root.addEventListener('click', (event) => {
    if (!hold.swallowClick()) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  root.addEventListener('scroll', (event) => { if (anchor && event.target.contains?.(anchor)) hide(); }, true);
  window.addEventListener('resize', hide);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') hide(); });

  return {
    hide,
    // After a redraw: finds the icon again, since some are made anew, and shows its new text.
    refresh() {
      if (!anchor) return;
      const now = anchor.isConnected ? anchor : key && root.querySelector(`[data-hint-key="${key}"]`);
      if (now?.dataset.hint && now.getClientRects().length) show(now);
      else hide();
    },
  };
}
