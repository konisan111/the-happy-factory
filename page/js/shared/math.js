window.HappyFactory = {};

(() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  Object.assign(window.HappyFactory, { clamp });
})();
