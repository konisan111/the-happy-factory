(() => {
  const { fillEllipse, drawFace, clamp, playPop } = window.HappyFactory;

  const MAX_SMILEYS = 24;
  const GRAVITY = 900;
  const MOODS = ['laughing', 'closedMouth', 'blushing', 'wink', 'blushingLaugh'];

  class Smileys {
    list = [];

    constructor(water, particles) {
      this.water = water;
      this.particles = particles;
    }

    add(atX) {
      const { width } = this.water;
      const r = 20 + Math.random() * 12;
      const x = clamp(atX ?? width * (.12 + Math.random() * .76), r, Math.max(r, width - r));

      this.list.push({
        mood: MOODS[(Math.random() * MOODS.length) | 0],
        x,
        y: -r,
        vx: (Math.random() - .5) * 70,
        vy: 60,
        r,
        angle: (Math.random() - .5) * .6,
        spin: 0,
        squash: 0,
        squashSpeed: 0,
        wet: false,
      });

      if (this.list.length > MAX_SMILEYS) this.#pop(this.list.shift());
    }

    scatterInTank(count) {
      for (let i = 0; i < count; i++) {
        this.add();
        Object.assign(this.list[i], {
          y: this.water.baseline - Math.random() * 30,
          vy: 0,
          wet: true,
        });
      }
    }

    push(x, y, dx, dy) {
      for (const smiley of this.list) {
        if (Math.hypot(smiley.x - x, smiley.y - y) < smiley.r + 12) {
          smiley.vx += dx * 7;
          smiley.vy += dy * 7;
          smiley.squashSpeed += 1.5;
        }
      }
    }

    move(dt) {
      for (const smiley of this.list) this.#float(smiley, dt);

      for (let pass = 0; pass < 3; pass++) {
        this.#separate();
        this.#keepInside();
      }
    }

    draw(context) {
      for (const smiley of this.list) this.#drawOne(context, smiley);
    }

    #pop(smiley) {
      playPop(smiley.r);
      this.particles.burst(smiley);
      this.water.poke(smiley.x, 7);
    }

    #float(smiley, dt) {
      const { water, particles } = this;
      const submerged = clamp((smiley.y + smiley.r - water.surfaceAt(smiley.x)) / (2 * smiley.r), 0, 1);

      if (submerged > 0 && !smiley.wet) this.#splash(smiley);
      if (submerged === 0 && smiley.y + smiley.r < water.surfaceAt(smiley.x) - 12) smiley.wet = false;

      smiley.vy += GRAVITY * (1 - 1.75 * submerged) * dt;
      const drag = Math.exp(-3.2 * submerged * dt);
      smiley.vx *= drag;
      smiley.vy *= drag;

      if (submerged > 0 && submerged < 1) {
        const slope = water.surfaceAt(smiley.x + 8) - water.surfaceAt(smiley.x - 8);
        smiley.vx -= slope * -14 * dt;
        water.poke(smiley.x, smiley.vy * dt * .05, 2);
      }

      if (submerged > .9 && Math.random() < .04) {
        particles.addBubble(smiley.x + (Math.random() - .5) * smiley.r, smiley.y + smiley.r, 1 + Math.random() * 3);
      }

      smiley.vx += 14 * submerged * dt;
      smiley.x += smiley.vx * dt;
      smiley.y += smiley.vy * dt;

      smiley.spin += (-14 * smiley.angle - 3 * smiley.spin + smiley.vx * .02) * dt;
      smiley.angle += smiley.spin * dt;
      smiley.squashSpeed += (-190 * smiley.squash - 9 * smiley.squashSpeed) * dt;
      smiley.squash = clamp(smiley.squash + smiley.squashSpeed * dt, -.3, .3);
    }

    #splash(smiley) {
      const strength = Math.min(1, smiley.vy / 700);
      smiley.wet = true;
      this.water.poke(smiley.x, strength * smiley.r * .55);
      this.particles.spray(smiley.x, this.water.surfaceAt(smiley.x), (6 + strength * 22) | 0, 150 + strength * 330);
      smiley.squashSpeed -= strength * 7;
      smiley.vy *= .55;
    }

    #separate() {
      for (let i = 0; i < this.list.length; i++) {
        for (let j = i + 1; j < this.list.length; j++) {
          this.#collide(this.list[i], this.list[j]);
        }
      }
    }

    #collide(a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy) || .1;
      const overlap = a.r + b.r - distance;
      if (overlap <= 0) return;

      const nx = dx / distance;
      const ny = dy / distance;
      const shift = overlap * .4;
      a.x -= nx * shift;
      a.y -= ny * shift;
      b.x += nx * shift;
      b.y += ny * shift;

      const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (closing >= 0) return;

      const impulse = closing * .6;
      a.vx += impulse * nx;
      a.vy += impulse * ny;
      b.vx -= impulse * nx;
      b.vy -= impulse * ny;

      if (closing < -90) {
        a.squashSpeed += closing * .008;
        b.squashSpeed += closing * .008;
      }
    }

    #keepInside() {
      const { width, height } = this.water;

      for (const smiley of this.list) {
        if (smiley.x < smiley.r) {
          smiley.x = smiley.r;
          smiley.vx = Math.abs(smiley.vx) * .5;
        }
        if (smiley.x > width - smiley.r) {
          smiley.x = width - smiley.r;
          smiley.vx = -Math.abs(smiley.vx) * .5;
        }
        if (smiley.y > height - smiley.r) {
          smiley.y = height - smiley.r;
          smiley.vy *= -.3;
          smiley.vx *= .97;
        }
      }
    }

    #drawOne(context, { x, y, r, angle, squash, mood }) {
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.scale(1 - squash, 1 + squash);
      fillEllipse(context, 0, 0, r, r, '#ffd23f');
      context.scale(r / 15, r / 15);
      context.translate(-38, -20);

      if (mood === 'blushing' || mood === 'blushingLaugh') {
        fillEllipse(context, 29, 22, 3, 1.9, 'rgba(255,110,90,.6)');
        fillEllipse(context, 47, 22, 3, 1.9, 'rgba(255,110,90,.6)');
      }

      drawFace(context, {
        wink: mood === 'wink',
        closedMouth: mood === 'closedMouth' || mood === 'blushing',
      });
      context.restore();
    }
  }

  Object.assign(window.HappyFactory, { Smileys });
})();
