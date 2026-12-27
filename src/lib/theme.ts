/**
 * Subscribe to both OS color-scheme changes and explicit `data-theme` attribute
 * toggles on `<html>`. Returns an unsubscribe function.
 */
export function observeThemeChange(onChange: () => void): () => void {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', onChange);
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => {
    mq.removeEventListener('change', onChange);
    mo.disconnect();
  };
}
