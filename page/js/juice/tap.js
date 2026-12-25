(() => {
  const { fillBox, drawPipe } = window.HappyFactory;

  const SPOUT_TOP = 58;
  const FILL_PER_SECOND = .12;

  class Tap {
    #head = SPOUT_TOP;
    #headSpeed = 0;
    #tail = SPOUT_TOP;
    #tailSpeed = 0;
    #flow = 0;
    #pouring = false;
    #reachedSurface = false;

    constructor(water, particles, valve) {
      this.water = water;
      this.particles = particles;
      this.valve = valve;
    }

    get x() {
      return Math.min(110, this.water.width * .25);
    }

    pour(dt) {
      this.valve.advance(dt);
      const bottom = this.water.surfaceAt(this.x) + 4;
      this.#moveStream(dt, bottom);

      if (!this.#reachedSurface || this.#tail >= bottom - 2) return;

      if (this.water.isFull) {
        this.valve.close();
        return;
      }

      this.water.fillUp(dt * FILL_PER_SECOND * this.#flow);
      this.#disturbSurface();
    }

    draw(context, offsetLeft) {
      const spout = this.x;
      const pipe = new Path2D();
      pipe.moveTo(-offsetLeft, 32);
      pipe.lineTo(spout - 16, 32);
      pipe.quadraticCurveTo(spout, 32, spout, 48);

      this.#drawStream(context);
      drawPipe(context, pipe, 0, 1);
      fillBox(context, spout - 10, 48, 20, 10, 3, '#8b95a6');
      this.valve.draw(context, 40, 32);
    }

    #moveStream(dt, bottom) {
      const open = this.valve.opening > .02;

      if (open) {
        if (!this.#pouring) {
          this.#head = this.#tail = SPOUT_TOP;
          this.#headSpeed = 30;
          this.#tailSpeed = 0;
          this.#reachedSurface = false;
        }
        this.#flow = this.valve.opening;
        this.#headSpeed += 520 * dt;
        this.#head = Math.min(bottom, this.#head + this.#headSpeed * dt);
        if (this.#head >= bottom) this.#reachedSurface = true;
        if (this.#reachedSurface) this.#head = bottom;
      } else if (this.#tail < this.#head) {
        this.#tailSpeed += 900 * dt;
        this.#tail += this.#tailSpeed * dt;
        this.#headSpeed += 520 * dt;
        this.#head = Math.min(bottom, this.#head + this.#headSpeed * dt);
      }

      this.#pouring = open;
    }

    #disturbSurface() {
      const { water, particles } = this;
      const x = this.x;
      water.poke(x, .35 * this.#flow, 2);

      if (Math.random() < .3 * this.#flow) {
        const bubbleX = x + (Math.random() - .5) * 18;
        const bubbleY = water.surfaceAt(x) + 12 + Math.random() * 45;
        particles.addBubble(bubbleX, Math.min(water.height, bubbleY), 1 + Math.random() * 2.5);
      }

      if (Math.random() < .12 * this.#flow) particles.spray(x, water.surfaceAt(x) - 2, 1, 120);
    }

    #drawStream(context) {
      const head = this.#head;
      const tail = this.#tail;
      if (tail >= head - 1) return;

      const x = this.x;
      const { time } = this.water;
      const topWidth = 7 * this.#flow + .5;
      const bottomWidth = topWidth * .65;
      const middle = (tail + head) / 2;
      const wobble = Math.sin(time * 11) * .9;

      const gradient = context.createLinearGradient(x - topWidth, 0, x + topWidth, 0);
      gradient.addColorStop(0, 'rgba(225,125,8,.95)');
      gradient.addColorStop(.5, 'rgba(255,183,28,.92)');
      gradient.addColorStop(1, 'rgba(222,118,6,.95)');

      context.fillStyle = gradient;
      context.beginPath();
      context.moveTo(x - topWidth, tail);
      context.quadraticCurveTo(x - bottomWidth + wobble, middle, x - bottomWidth, head);
      context.arc(x, head, bottomWidth, Math.PI, 0, true);
      context.quadraticCurveTo(x + bottomWidth + wobble, middle, x + topWidth, tail);
      context.fill();

      context.strokeStyle = 'rgba(255,250,225,.75)';
      context.lineWidth = 1;

      for (let i = 0; i < 9; i++) {
        const y = SPOUT_TOP + ((time * 190 + i * 47) % Math.max(1, head - SPOUT_TOP));
        if (y < tail + 4 || y > head - 3) continue;

        context.beginPath();
        context.arc(x + Math.sin(i * 7.3) * bottomWidth * .5, y, 1 + (i % 3) * .6, 0, Math.PI * 2);
        context.stroke();
      }
    }
  }

  Object.assign(window.HappyFactory, { Tap });
})();
