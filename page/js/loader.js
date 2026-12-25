(() => {
  const MIN_MS = 1800;
  const MAX_MS = 7000;
  const WAVE = 5;

  const loader = document.querySelector('.loader');
  const juice = loader.querySelector('.ljuice');
  const start = performance.now();
  let loaded = false;
  let progress = 0;
  let last = start;

  addEventListener('load', () => { loaded = true; });

  const fill = (now) => {
    const elapsed = now - start;
    const ready = loaded || elapsed > MAX_MS;
    const target = Math.min(elapsed / MIN_MS, ready ? 1 : .9);
    progress = Math.min(target, progress + Math.max(0, now - last) / 700);
    last = now;

    const { offsetWidth: width, offsetHeight: height } = juice;
    const front = progress * (width + 2 * WAVE) - WAVE;
    const points = ['0px 0px'];
    for (let i = 0; i <= 16; i++) {
      const y = (i / 16) * height;
      points.push(`${front + Math.sin(y * .11 + now * .008) * WAVE}px ${y}px`);
    }
    points.push(`0px ${height}px`);
    juice.style.clipPath = `polygon(${points.join(',')})`;

    if (progress < 1) {
      requestAnimationFrame(fill);
      return;
    }

    setTimeout(() => loader.classList.add('done'), 250);
    setTimeout(() => loader.remove(), 900);
  };

  requestAnimationFrame(fill);
})();
