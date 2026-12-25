(() => {
  const ROTATE_MS = 3600;

  function initCounterRotation() {
    const counters = [...document.querySelectorAll('.monitor dl div')];
    let current = 0;

    setInterval(() => {
      counters[current].classList.remove('on');
      current = (current + 1) % counters.length;
      counters[current].classList.add('on');
    }, ROTATE_MS);
  }

  Object.assign(window.HappyFactory, { initCounterRotation });
})();
