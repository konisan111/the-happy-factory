(() => {
  const { clamp } = window.HappyFactory;

  const COLUMNS = 90;
  const START_FILL = .42;
  const FULL_Y = 92;

  class Water {
    width = 1;
    height = 1;
    fill = START_FILL;
    time = 0;
    #pending = 0;
    #heights = new Float32Array(COLUMNS);
    #speeds = new Float32Array(COLUMNS);

    get baseline() {
      return this.height - this.fill * (this.height - FULL_Y);
    }

    get isFull() {
      return this.fill >= 1;
    }

    get isEmpty() {
      return this.fill <= 0;
    }

    get depth() {
      return Math.min(1, (this.height - this.baseline) / 30);
    }

    surfaceAt(x) {
      const position = clamp((x / this.width) * (COLUMNS - 1), 0, COLUMNS - 1.001);
      const column = position | 0;
      const wave = this.#heights[column] + (this.#heights[column + 1] - this.#heights[column]) * (position - column);
      const ripple = Math.sin(x * .021 + this.time * 2.1) * 3 + Math.sin(x * .047 - this.time * 3.3) * 1.6;
      return clamp(this.baseline + (wave + ripple) * this.depth, FULL_Y - 12, this.height);
    }

    poke(x, force, spread = 3) {
      const middle = clamp(Math.round((x / this.width) * (COLUMNS - 1)), 0, COLUMNS - 1);

      for (let offset = -spread * 2; offset <= spread * 2; offset++) {
        if (this.#speeds[middle + offset] !== undefined) {
          this.#speeds[middle + offset] += force * Math.exp((-offset * offset) / (spread * spread));
        }
      }
    }

    drain(amount) {
      this.fill = Math.max(0, this.fill - amount);
    }

    fillUp(amount) {
      this.fill = Math.min(1, this.fill + amount);
    }

    advance(dt) {
      this.time += dt;
      this.#pending += dt;

      while (this.#pending > 1 / 60) {
        this.#simulate();
        this.#pending -= 1 / 60;
      }
    }

    #simulate() {
      const heights = this.#heights;
      const speeds = this.#speeds;

      for (let i = 0; i < COLUMNS; i++) {
        speeds[i] += -.018 * heights[i] - .028 * speeds[i];
        heights[i] += speeds[i];
      }

      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < COLUMNS; i++) {
          if (i > 0) speeds[i - 1] += .11 * (heights[i] - heights[i - 1]);
          if (i < COLUMNS - 1) speeds[i + 1] += .11 * (heights[i] - heights[i + 1]);
        }
      }

      if (Math.random() < .05) this.poke(Math.random() * this.width, (Math.random() - .5) * 1.6);
    }
  }

  Object.assign(window.HappyFactory, { Water });
})();
