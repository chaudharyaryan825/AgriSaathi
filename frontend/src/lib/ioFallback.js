// Scroll-reveal animations rely on IntersectionObserver. If it is missing (very old WebViews, test environments),
// provide a stand-in that reports every element as visible so content always appears instead of crashing.
if (typeof window !== "undefined" && !("IntersectionObserver" in window)) {
  window.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; }
    observe(el) { setTimeout(() => this.callback([{ target: el, isIntersecting: true, intersectionRatio: 1 }], this), 0); }
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  };
}
