(() => {
  const REFRESH_MS = 10 * 60 * 1000;

  const fullFormat = new Intl.NumberFormat('en-US');
  const compactFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

  function showNumber(element, value) {
    const compactFrom = element.tagName === 'DD' ? 10_000_000 : 1_000_000;
    const format = value >= compactFrom ? compactFormat : fullFormat;
    element.textContent = format.format(value);
  }

  function renderTotals(links, channels) {
    for (const element of document.querySelectorAll('.monitor dd[data-stat]')) {
      const total = links.reduce((sum, link) => sum + channels[link][element.dataset.stat], 0);
      showNumber(element, total);
    }
  }

  function renderChannelCards(channels) {
    for (const card of document.querySelectorAll('.stats[data-channel]')) {
      const stats = channels[card.dataset.channel];
      if (!stats) continue;

      for (const element of card.querySelectorAll('[data-stat]')) {
        showNumber(element, stats[element.dataset.stat]);
      }
    }
  }

  async function fetchJson(url) {
    const response = await fetch(url, { cache: 'no-store' });
    return response.ok ? response.json() : null;
  }

  async function loadStats() {
    try {
      const links = await fetchJson('data/channels.json');
      const stats = await fetchJson(`stats.json?t=${Date.now()}`);
      if (!links || !stats) return;

      const { channels } = stats;
      if (!links.every((link) => channels[link])) return;

      renderTotals(links, channels);
      renderChannelCards(channels);
    } catch (error) {
      console.warn('stats.json:', error.message);
    }
  }

  function initStats() {
    loadStats();
    setInterval(loadStats, REFRESH_MS);
  }

  Object.assign(window.HappyFactory, { initStats });
})();
