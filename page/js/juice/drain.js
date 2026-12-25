(() => {
  const { fillBox, drawPipe, clamp } = window.HappyFactory;

  const WHEEL_DROP = 32;
  const SPOUT_DROP = 70;
  const DRAIN_PER_SECOND = .16;

  class Drain {
    #strength = 0;
    #length = 0;

    constructor(water, particles, valve) {
      this.water = water;
      this.particles = particles;
      this.valve = valve;
    }

    get x() {
      return this.water.width - Math.min(110, this.water.width * .25);
    }

    get wheelY() {
      return this.water.height + WHEEL_DROP;
    }

    run(dt) {
      this.valve.advance(dt);
      const flow = this.water.isEmpty ? 0 : this.valve.opening;
      this.#strength += clamp(flow - this.#strength, -dt * 1.6, dt * 3);
      this.#length = this.#strength > 0 ? this.#length + 260 * dt : 0;

      if (flow <= 0) return;

      this.water.drain(dt * DRAIN_PER_SECOND * flow);
      this.water.poke(this.x, -.12 * flow, 3);
      if (Math.random() < .2 * flow) {
        this.particles.addBubble(this.x + (Math.random() - .5) * 30, this.water.height - 3, 1 + Math.random() * 2);
      }
    }

    draw(context, canvasBottom) {
      const x = this.x;
      const top = this.water.height;
      const pipe = new Path2D();
      pipe.moveTo(x, top);
      pipe.lineTo(x, top + SPOUT_DROP - 10);

      this.#drawStream(context, x, top + SPOUT_DROP, canvasBottom);
      drawPipe(context, pipe, 1, 0);
      fillBox(context, x - 12, top - 2, 24, 7, 2, '#8b95a6');
      fillBox(context, x - 10, top + SPOUT_DROP - 10, 20, 10, 3, '#8b95a6');
      this.valve.draw(context, x, this.wheelY);
    }

    #drawStream(context, x, from, to) {
      if (this.#strength <= 0) return;

      const end = Math.min(to, from + this.#length);
      const width = 6 * this.#strength + 1;
      const alpha = Math.min(1, this.#strength * 2.5);
      const wobble = Math.sin(this.water.time * 11) * 1.2;

      const fade = context.createLinearGradient(0, from, 0, to);
      fade.addColorStop(0, `rgba(255,183,28,${.95 * alpha})`);
      fade.addColorStop(.4, `rgba(240,150,15,${.85 * alpha})`);
      fade.addColorStop(1, 'rgba(225,125,8,0)');

      context.fillStyle = fade;
      context.beginPath();
      context.moveTo(x - width, from);
      context.quadraticCurveTo(x - width * .6 + wobble, (from + end) / 2, x - width * .55, end);
      context.lineTo(x + width * .55, end);
      context.quadraticCurveTo(x + width * .6 + wobble, (from + end) / 2, x + width, from);
      context.fill();
    }
  }

  Object.assign(window.HappyFactory, { Drain });
})();
