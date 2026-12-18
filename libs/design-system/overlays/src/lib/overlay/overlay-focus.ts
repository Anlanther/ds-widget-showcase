const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function isFocusableElement(element: HTMLElement): boolean {
  if (element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true') {
    return false;
  }
  if (element.closest('[inert]')) {
    return false;
  }
  if (element.tabIndex < 0 && !element.hasAttribute('tabindex')) {
    return false;
  }
  if (element.getClientRects().length === 0) {
    return false;
  }
  const view = element.ownerDocument.defaultView;
  if (view && view.getComputedStyle(element).visibility === 'hidden') {
    return false;
  }
  return true;
}

export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    isFocusableElement,
  );
}

export function findInitialFocus(root: HTMLElement): HTMLElement | null {
  const explicit = root.querySelector<HTMLElement>(
    '[autofocus], [data-ds-overlay-focus]',
  );
  if (explicit) {
    return explicit;
  }
  return getFocusableElements(root)[0] ?? null;
}

export function focusElement(element: HTMLElement | null): void {
  if (!element) {
    return;
  }
  try {
    element.focus({ preventScroll: true });
  } catch {
    element.focus();
  }
}
