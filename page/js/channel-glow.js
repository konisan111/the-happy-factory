(() => {
  function initChannelGlow() {
    for (const card of document.querySelectorAll('.channel')) {
      card.addEventListener('pointermove', (event) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - box.left}px`);
        card.style.setProperty('--my', `${event.clientY - box.top}px`);
      });
    }
  }

  Object.assign(window.HappyFactory, { initChannelGlow });
})();
