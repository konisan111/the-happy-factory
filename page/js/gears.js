(() => {
  const { LARGE_GEAR, SMALL_GEAR_LEFT, SMALL_GEAR_RIGHT } = window.HappyFactory;

  const GEAR_PAIRS = [
    { side: 'left', top: 120 },
    { side: 'right', top: 330 },
    { side: 'left', top: 890 },
    { side: 'right', top: 1150 },
    { side: 'left', top: 1700 },
    { side: 'right', top: 2000 },
  ];

  const SMALL_GEAR_DROP = 215;

  function gearMarkup({ viewBox, width, side, inset, top, duration, direction, shape }) {
    return `
      <svg class="cog" viewBox="${viewBox}" style="width:${width}px; ${side}:calc(var(--peek) - ${inset}px); top:${top}px">
        <g class="rot" style="animation-duration:${duration}s; animation-direction:${direction}">
          <path d="${shape}" fill-rule="evenodd"/>
        </g>
      </svg>`;
  }

  function gearPairMarkup({ side, top }) {
    const large = gearMarkup({
      viewBox: '-20 -20 240 240',
      width: 240,
      side,
      inset: 240,
      top,
      duration: 45,
      direction: 'normal',
      shape: LARGE_GEAR,
    });

    const small = gearMarkup({
      viewBox: '22 22 156 156',
      width: 156,
      side,
      inset: 179.8,
      top: top + SMALL_GEAR_DROP,
      duration: 27.5,
      direction: 'reverse',
      shape: side === 'left' ? SMALL_GEAR_LEFT : SMALL_GEAR_RIGHT,
    });

    return large + small;
  }

  function initGears() {
    document.querySelector('.edges').innerHTML = GEAR_PAIRS.map(gearPairMarkup).join('');
  }

  Object.assign(window.HappyFactory, { initGears });
})();
