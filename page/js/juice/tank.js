(() => {
  const { fitCanvas, clamp, clipToTank, drawBackPane, drawFrontGlass, drawLiquid, Particles, Smileys, unlockAudio, Tap, Drain, Valve, Water } = window.HappyFactory;

  const SIDE_PADDING = 8;
  const BOTTOM_PADDING = 150;
  const WHEEL_SIZE = 56;
  const STARTING_SMILEYS = 9;

  const BACK_LIQUID = {
    lift: 14,
    top: 'rgba(240,160,30,.38)',
    bottom: 'rgba(120,60,5,.5)',
    mirrored: true,
  };

  const FRONT_LIQUID = {
    lift: 0,
    top: 'rgba(255,200,45,.42)',
    bottom: 'rgba(215,120,10,.72)',
    edge: 'rgba(255,240,170,.9)',
  };

  function initJuiceTank() {
    const canvas = document.getElementById('tank');
    const context = canvas.getContext('2d');
    const tapButton = document.getElementById('tap');
    const drainButton = document.getElementById('drain');

    const water = new Water();
    const particles = new Particles(water);
    const smileys = new Smileys(water, particles);
    const tap = new Tap(water, particles, new Valve(tapButton));
    const drain = new Drain(water, particles, new Valve(drainButton));

    const resize = () => {
      water.width = Math.max(1, (canvas.clientWidth || 1) - 2 * SIDE_PADDING);
      water.height = (canvas.clientHeight || BOTTOM_PADDING + 1) - BOTTOM_PADDING;
      drainButton.style.left = `${SIDE_PADDING + drain.x - WHEEL_SIZE / 2}px`;
      drainButton.style.top = `${drain.wheelY - WHEEL_SIZE / 2}px`;
    };

    const step = (dt) => {
      particles.ageRings(dt);
      water.advance(dt);
      smileys.move(dt);
      particles.move(dt);
      tap.pour(dt);
      drain.run(dt);

      if (!water.isEmpty && Math.random() < .09) {
        particles.addBubble(Math.random() * water.width, water.height, 1 + Math.random() * 2.5);
      }
    };

    const draw = () => {
      fitCanvas(canvas, water.width + 2 * SIDE_PADDING, water.height + BOTTOM_PADDING);
      context.translate(SIDE_PADDING, 0);
      drawBackPane(context, water);

      context.save();
      clipToTank(context, water);
      drawLiquid(context, water, BACK_LIQUID);
      context.restore();

      smileys.draw(context);
      particles.drawRings(context);

      context.save();
      clipToTank(context, water);
      drawLiquid(context, water, FRONT_LIQUID);
      particles.drawBubbles(context);
      context.restore();

      drawFrontGlass(context, water);
      drain.draw(context, water.height + BOTTOM_PADDING);
      tap.draw(context, SIDE_PADDING);
      particles.drawDrops(context);
    };

    canvas.addEventListener('pointerdown', (event) => {
      if (event.offsetY > water.height) return;
      unlockAudio();
      smileys.add(event.offsetX - SIDE_PADDING);
    });

    let lastPointer = null;

    canvas.addEventListener('pointermove', (event) => {
      const x = event.offsetX - SIDE_PADDING;
      const y = event.offsetY;
      const dx = lastPointer ? x - lastPointer.x : 0;
      const dy = lastPointer ? y - lastPointer.y : 0;
      lastPointer = { x, y };

      if (Math.abs(y - water.surfaceAt(x)) < 46) {
        water.poke(x, clamp((dy + Math.abs(dx) * .4) * .35, -5, 5), 2);
        if (Math.abs(dx) > 14) particles.spray(x, water.surfaceAt(x), 2, 220);
      }

      smileys.push(x, y, dx, dy);
    });

    canvas.addEventListener('pointerleave', () => {
      lastPointer = null;
    });

    let lastFrame = performance.now();

    const animate = (now = lastFrame) => {
      const dt = clamp((now - lastFrame) / 1000, 0, .025);
      lastFrame = now;
      resize();
      step(dt);
      draw();
      requestAnimationFrame(animate);
    };

    resize();
    addEventListener('resize', resize);
    smileys.scatterInTank(STARTING_SMILEYS);
    animate();
  }

  Object.assign(window.HappyFactory, { initJuiceTank });
})();
