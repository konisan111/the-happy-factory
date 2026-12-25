(() => {
  function initChalk() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const groups = new Map();
    for (const element of document.querySelectorAll('.chalk')) {
      const parent = element.parentElement;
      groups.set(parent, [...(groups.get(parent) || []), element]);
      element.classList.add('wait');
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        for (const element of groups.get(target)) element.classList.replace('wait', 'drawn');
        observer.unobserve(target);
      }
    }, { threshold: .2 });

    for (const parent of groups.keys()) observer.observe(parent);
  }

  Object.assign(window.HappyFactory, { initChalk });
})();
