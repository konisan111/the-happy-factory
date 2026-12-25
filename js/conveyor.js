(() => {
  const { fillEllipse, fitCanvas, drawFace, clamp } = window.HappyFactory;

  const SLOT = 118;
  const PANEL_WIDTH = 66;
  const PANEL_HEIGHT = 112;
  const PANEL_TOP = 30;
  const HOLD_SECONDS = .65;
  const MOVE_SECONDS = .95;
  const CYCLE_SECONDS = HOLD_SECONDS + MOVE_SECONDS;
  const LIGHT = '255,210,63';

  const easeInOut = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const overshoot = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

  function drawSmiley(context, x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    fillEllipse(context, 0, 0, 21, 21, '#ffd23f');
    context.scale(1.45, 1.45);
    context.translate(-38, -19.5);
    drawFace(context);
    context.restore();
  }

  function drawPlayIcon(context, x, y) {
    context.fillStyle = 'rgba(255,255,255,.25)';
    context.beginPath();
    context.moveTo(x - 8, y - 12);
    context.lineTo(x + 14, y);
    context.lineTo(x - 8, y + 12);
    context.fill();
  }

  function drawPanel(context, left, middle, phase, moveProgress) {
    const holding = phase < HOLD_SECONDS;
    const offset = left + PANEL_WIDTH / 2 - middle;
    const leaving = !holding && moveProgress > .5 && offset < 1;
    const lit = offset > -1 && !leaving;
    const popping = lit && offset < 1 && holding;

    const pop = popping ? clamp(phase / .45, 0, 1) : 1;
    const hop = popping ? Math.sin(Math.PI * pop) * 9 : 0;
    const centerX = left + PANEL_WIDTH / 2;
    const centerY = PANEL_TOP + PANEL_HEIGHT / 2 - 8 - hop;

    context.beginPath();
    if (context.roundRect) context.roundRect(left, PANEL_TOP - hop, PANEL_WIDTH, PANEL_HEIGHT, 9);
    else context.rect(left, PANEL_TOP - hop, PANEL_WIDTH, PANEL_HEIGHT);
    context.fillStyle = lit ? `rgba(${LIGHT},.08)` : 'transparent';
    context.fill();
    context.strokeStyle = lit ? '#ffd23f' : 'rgba(255,255,255,.22)';
    context.lineWidth = 1.4;
    context.stroke();

    if (lit) drawSmiley(context, centerX, centerY, Math.max(0, overshoot(pop)));
    else drawPlayIcon(context, centerX, centerY);
  }

  function drawConveyor(canvas, time) {
    const context = canvas.getContext('2d');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const middle = width / 2;
    fitCanvas(canvas, width, height);

    const phase = time % CYCLE_SECONDS;
    const moveProgress = clamp((phase - HOLD_SECONDS) / MOVE_SECONDS, 0, 1);
    const travelled = (Math.floor(time / CYCLE_SECONDS) + easeInOut(moveProgress)) * SLOT;
    const firstLeft = ((middle - PANEL_WIDTH / 2 + travelled) % SLOT) - SLOT;

    for (let left = firstLeft; left < width + SLOT; left += SLOT) {
      drawPanel(context, left, middle, phase, moveProgress);
    }

    const glow = phase < HOLD_SECONDS ? Math.sin(Math.PI * clamp(phase / HOLD_SECONDS, 0, 1)) : 0;
    context.fillStyle = 'rgba(255,255,255,.18)';
    context.fillRect(0, PANEL_TOP + PANEL_HEIGHT + 16, width, 2);
    context.fillStyle = `rgba(${LIGHT},${.5 + .5 * glow})`;
    context.fillRect(middle - 22, 8, 44, 4);
  }

  function initConveyor() {
    const canvas = document.getElementById('belt');
    const drawStill = () => drawConveyor(canvas, .5);
    drawStill();

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      addEventListener('resize', drawStill);
      return;
    }

    const start = performance.now();
    const animate = (now) => {
      drawConveyor(canvas, Math.max(0, now - start) / 1000);
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  Object.assign(window.HappyFactory, { initConveyor });
})();
