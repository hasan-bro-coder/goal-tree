/** Register the service worker (production builds only, so dev reloads aren't cached). */
export function registerSW() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  addEventListener('load', () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(err => console.warn('SW failed', err));
  });
}
