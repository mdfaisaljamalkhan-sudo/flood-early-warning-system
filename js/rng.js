// Seeded random number generator (for reproducibility)

class SeededRNG {
  constructor(seed) {
    this.seed = seed;
    this.m = 0x80000000; // 2^31
    this.a = 1103515245;
    this.c = 12345;
    this.state = seed ? seed : Math.floor(Math.random() * (this.m - 1));
  }

  next() {
    this.state = (this.a * this.state + this.c) % this.m;
    return this.state / (this.m - 1);
  }

  // Random integer between min and max (inclusive)
  nextInt(min, max) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  // Gaussian (normal distribution) using Box-Muller transform
  nextGaussian() {
    let u1 = this.next();
    let u2 = this.next();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }
}

// Global RNG instance
let globalRNG = new SeededRNG(42);

// Set a new seed globally
function setSeed(seed) {
  globalRNG = new SeededRNG(seed);
  return seed;
}

// Get current seed
function getSeed() {
  return globalRNG.seed;
}

// Convenience functions
function random() {
  return globalRNG.next();
}

function randomInt(min, max) {
  return globalRNG.nextInt(min, max);
}

function randomGaussian() {
  return globalRNG.nextGaussian();
}

// Gaussian with mean and stddev
function randomNormal(mean, stddev) {
  return mean + globalRNG.nextGaussian() * stddev;
}

// Skewed distribution (towards lower values, long tail to right)
function randomSkewed(min, max, skewFactor = 2) {
  const u = globalRNG.next();
  const skewed = Math.pow(u, 1 / skewFactor);
  return min + skewed * (max - min);
}
