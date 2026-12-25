(() => {
  const MAX_DROPS = 220;
  const RING_SECONDS = .28;
  const GRAVITY = 900;

  class Particles {
    drops = [];
    bubbles = [];
    rings = [];

    constructor(water) {
      this.water = water;
    }

    spray(x, y, count, power) {
      for (let i = 0; i < count && this.drops.length < MAX_DROPS; i++) {
        this.drops.push({
          x: x + (Math.random() - .5) * 24,
          y,
          vx: (Math.random() - .5) * power * .9,
          vy: -(.35 + Math.random() * .65) * power,
          r: 1.5 + Math.random() * 4,
        });
      }
    }

    burst({ x, y, r }) {
      this.rings.push({ x, y, r, t: 0 });

      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2;
        const speed = 170 + Math.random() * 230;
        this.drops.push({
          x: x + Math.cos(angle) * r * .6,
          y: y + Math.sin(angle) * r * .6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 120,
          r: 2 + Math.random() * 3.5,
        });
      }
    }

    addBubble(x, y, r) {
      this.bubbles.push({ x, y, r });
    }

    ageRings(dt) {
      for (const ring of this.rings) ring.t += dt;
    }

    move(dt) {
      this.#moveDrops(dt);
      this.#moveBubbles(dt);
    }

    #moveDrops(dt) {
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const drop = this.drops[i];
        drop.vy += GRAVITY * dt;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;

        if (drop.vy > 0 && drop.y > this.water.surfaceAt(drop.x)) {
          this.water.poke(drop.x, drop.r * .22, 1);
          this.drops.splice(i, 1);
        }
      }
    }

    #moveBubbles(dt) {
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const bubble = this.bubbles[i];
        bubble.y -= (30 + bubble.r * 14) * dt;
        bubble.x += Math.sin(this.water.time * 6 + bubble.r * 9) * .4;

        if (bubble.y < this.water.surfaceAt(bubble.x) + 3) this.bubbles.splice(i, 1);
      }
    }

    drawRings(context) {
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        const progress = ring.t / RING_SECONDS;

        if (progress >= 1) {
          this.rings.splice(i, 1);
          continue;
        }

        context.strokeStyle = `rgba(255,240,170,${1 - progress})`;
        context.lineWidth = 5 * (1 - progress) + 1;
        context.beginPath();
        context.arc(ring.x, ring.y, ring.r * (1 + progress * 1.3), 0, Math.PI * 2);
        context.stroke();
      }
    }

    drawBubbles(context) {
      context.lineWidth = 1.2;
      context.strokeStyle = 'rgba(255,248,210,.6)';

      for (const bubble of this.bubbles) {
        context.beginPath();
        context.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
        context.stroke();
      }
    }

    drawDrops(context) {
      context.lineCap = 'round';
      context.strokeStyle = '#ffd23f';

      for (const drop of this.drops) {
        context.lineWidth = drop.r * 2;
        context.beginPath();
        context.moveTo(drop.x, drop.y);
        context.lineTo(drop.x - drop.vx * .018, drop.y - drop.vy * .018);
        context.stroke();
      }
    }
  }

  Object.assign(window.HappyFactory, { Particles });
})();
