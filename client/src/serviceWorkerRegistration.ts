// The Create React App build used to ship an (opt-in, never registered)
// Workbox service worker. The Vite build does not generate one, so only
// unregister() is kept: it removes any worker a previous build may have left.
export function unregister() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error(error.message);
      });
  }
}
