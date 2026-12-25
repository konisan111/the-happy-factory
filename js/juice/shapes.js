(() => {
  function fillBox(context, x, y, width, height, radius, color) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fillStyle = color;
    context.fill();
  }

  Object.assign(window.HappyFactory, { fillBox });
})();
