/**
 * Obsługa trybu podglądu (`?preview=1`) dla funkcji będących jeszcze w trakcie wdrażania
 * (np. formularz kontaktowy przed konfiguracją Resend / przyszły kalendarz rezerwacji).
 *
 * Tryb jest bezstanowy (brak cookies i localStorage) — wystarczy dodać `?preview=1` do adresu URL.
 */
export function isPreviewMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('preview') === '1';
}

/**
 * Dla statycznych elementów poza wyspami:
 * - `[data-preview-only]:not([data-island])` jest ukryte domyślnie (`hidden`) i odsłaniane przy `?preview=1`
 * - `[data-preview-hide]` jest widoczne domyślnie i chowane przy `?preview=1`
 */
export function applyPreviewVisibility(root: ParentNode = document): void {
  if (!isPreviewMode()) return;

  for (const el of root.querySelectorAll<HTMLElement>('[data-preview-only]:not([data-island])')) {
    el.hidden = false;
  }

  for (const el of root.querySelectorAll<HTMLElement>('[data-preview-hide]')) {
    el.hidden = true;
  }
}
