// Share the wait so pageviews and early interactions queue behind one load.
let pending;

export function afterLoad() {
  if (location.pathname !== "/" && location.pathname !== "/pvg") {
    return Promise.resolve();
  }
  if (!pending) {
    pending = new Promise((resolve) => {
      const schedule = () => {
        if (window.requestIdleCallback) {
          window.requestIdleCallback(() => resolve(), { timeout: 1500 });
        } else {
          window.setTimeout(resolve, 0);
        }
      };
      if (document.readyState === "complete") schedule();
      else window.addEventListener("load", schedule, { once: true });
    });
  }
  return pending;
}
