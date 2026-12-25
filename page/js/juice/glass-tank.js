(() => {
  const { fillBox } = window.HappyFactory;

  const RIM = 76;

  function drawBackPane(context, { width, height }) {
    fillBox(context, 0, RIM, width, height - RIM - 34, 0, 'rgba(190,215,255,.045)');
  }

  function clipToTank(context, { width, height }) {
    const shape = new Path2D();
    shape.roundRect(0, RIM, width, height - RIM, [0, 0, 16, 16]);
    context.clip(shape);
  }

  function drawLiquid(context, water, { lift, top, bottom, edge, mirrored = false }) {
    const { width, height, depth } = water;
    if (water.isEmpty) return;

    const gradient = context.createLinearGradient(0, water.baseline - 30, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);

    context.beginPath();
    context.moveTo(0, height);
    for (let x = 0; x <= width + 6; x += 6) {
      context.lineTo(x, water.surfaceAt(mirrored ? width - x : x) - lift * depth);
    }
    context.lineTo(width, height);
    context.fillStyle = gradient;
    context.fill();

    if (!edge) return;

    context.beginPath();
    for (let x = 0; x <= width + 6; x += 6) context.lineTo(x, water.surfaceAt(x));
    context.strokeStyle = edge;
    context.lineWidth = 2.5;
    context.stroke();
  }

  function drawFrontGlass(context, { width, height }) {
    context.lineWidth = 2;
    context.lineCap = 'butt';
    context.strokeStyle = 'rgba(225,238,255,.7)';
    context.beginPath();
    context.moveTo(0, RIM);
    context.lineTo(0, height - 16);
    context.quadraticCurveTo(0, height, 16, height);
    context.lineTo(width - 16, height);
    context.quadraticCurveTo(width, height, width, height - 16);
    context.lineTo(width, RIM);
    context.stroke();

    fillBox(context, -6, RIM - 5, width + 12, 10, 3, 'rgba(205,222,245,.28)');
    context.lineWidth = 1.5;
    context.strokeStyle = 'rgba(240,247,255,.9)';
    context.beginPath();
    context.roundRect(-6, RIM - 5, width + 12, 10, 3);
    context.stroke();
  }

  Object.assign(window.HappyFactory, { drawBackPane, clipToTank, drawLiquid, drawFrontGlass });
})();
