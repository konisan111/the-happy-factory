(() => {
  const { fillEllipse } = window.HappyFactory;

  const HAPPY_EYES = new Path2D('M30 18c0-3.6 5-3.6 5 0M41 18c0-3.6 5-3.6 5 0');
  const WINKING_EYES = new Path2D('M30 18c0-3.6 5-3.6 5 0M41 17h5');
  const OPEN_MOUTH = new Path2D('M34.8 20.5h6.4c0 5.8-6.4 5.8-6.4 0z');
  const CLOSED_MOUTH = new Path2D('M34 21q4 4 8 0');

  function drawFace(context, { wink = false, closedMouth = false } = {}) {
    context.strokeStyle = context.fillStyle = '#3a2a05';
    context.lineCap = context.lineJoin = 'round';
    context.lineWidth = 2;
    context.stroke(wink ? WINKING_EYES : HAPPY_EYES);

    if (closedMouth) {
      context.stroke(CLOSED_MOUTH);
      return;
    }

    context.lineWidth = 1.6;
    context.fill(OPEN_MOUTH);
    context.stroke(OPEN_MOUTH);
    fillEllipse(context, 38, 23.4, 1.9, 1.2, '#ff8a80');
  }

  Object.assign(window.HappyFactory, { drawFace });
})();
