(() => {
  const { fillEllipse, clamp } = window.HappyFactory;

  const FULL_TURN = Math.PI * 1.5;
  const TURN_SPEED = 2.2;
  const RADIUS = 20;

  class Valve {
    opening = 0;
    #target = 0;
    #drag = null;
    #dragged = false;

    constructor(button) {
      this.button = button;
      button.addEventListener('pointerdown', (event) => this.#grab(event));
      button.addEventListener('pointermove', (event) => this.#turn(event));
      button.addEventListener('pointerup', () => { this.#drag = null; });
      button.addEventListener('pointercancel', () => { this.#drag = null; });
      button.addEventListener('click', (event) => {
        if (event.detail === 0 || !this.#dragged) this.#set(this.#target > 0 ? 0 : 1);
        this.#dragged = false;
      });
    }

    close() {
      this.#drag = null;
      this.#set(0);
    }

    advance(dt) {
      const step = TURN_SPEED * dt;
      this.opening += clamp(this.#target - this.opening, -step, step);
    }

    draw(context, x, y) {
      context.save();
      context.translate(x, y);

      fillEllipse(context, 0, 2, RADIUS + 3, RADIUS + 3, 'rgba(0,0,0,.28)');
      context.rotate(this.opening * FULL_TURN);

      const metal = context.createLinearGradient(-RADIUS, -RADIUS, RADIUS, RADIUS);
      metal.addColorStop(0, '#ffffff');
      metal.addColorStop(.5, '#aab3c2');
      metal.addColorStop(1, '#6f798b');
      context.strokeStyle = metal;
      context.lineCap = 'round';

      context.lineWidth = 3;
      context.beginPath();
      for (let i = 0; i < 4; i++) {
        context.moveTo(0, 0);
        context.lineTo(Math.cos(i * Math.PI / 2) * RADIUS, Math.sin(i * Math.PI / 2) * RADIUS);
      }
      context.stroke();

      context.lineWidth = 5;
      context.beginPath();
      context.arc(0, 0, RADIUS, 0, Math.PI * 2);
      context.stroke();

      fillEllipse(context, 0, 0, 6.5, 6.5, '#ffd23f');
      fillEllipse(context, 0, -RADIUS, 2.8, 2.8, '#ffd23f');
      context.restore();
    }

    #set(target) {
      this.#target = target;
      this.button.setAttribute('aria-pressed', target > 0);
    }

    #angle(event) {
      const box = this.button.getBoundingClientRect();
      return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2);
    }

    #grab(event) {
      this.button.setPointerCapture(event.pointerId);
      this.#drag = { angle: this.#angle(event), x: event.clientX, y: event.clientY };
      this.#dragged = false;
    }

    #turn(event) {
      const drag = this.#drag;
      if (!drag) return;
      if (!this.#dragged && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;

      const angle = this.#angle(event);
      const delta = Math.atan2(Math.sin(angle - drag.angle), Math.cos(angle - drag.angle));
      drag.angle = angle;
      this.#dragged = true;
      this.#set(clamp(this.#target + delta / FULL_TURN, 0, 1));
      this.opening = this.#target;
    }
  }

  function drawPipe(context, path, from, to) {
    context.lineCap = 'butt';
    context.lineJoin = 'round';
    for (const [width, color, shift] of [[16, '#6f798b', 0], [12, '#aab3c2', 0], [3, 'rgba(255,255,255,.65)', -3]]) {
      context.save();
      context.translate(shift * from, shift * to);
      context.lineWidth = width;
      context.strokeStyle = color;
      context.stroke(path);
      context.restore();
    }
  }

  Object.assign(window.HappyFactory, { Valve, drawPipe });
})();
