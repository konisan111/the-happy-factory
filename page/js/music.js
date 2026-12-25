(() => {
  const button = document.getElementById('music');
  const audio = new Audio();
  audio.loop = true;
  audio.volume = .4;
  audio.preload = 'metadata';
  audio.addEventListener('loadedmetadata', () => { button.hidden = false; });
  audio.src = 'assets/zene.mp3';

  button.addEventListener('click', () => {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });

  for (const type of ['play', 'pause']) {
    audio.addEventListener(type, () => button.setAttribute('aria-pressed', !audio.paused));
  }
})();
