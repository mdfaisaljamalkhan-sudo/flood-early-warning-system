// Synthetic data generator for flood prediction
// Generates scenarios using hidden rules based on five factors

const AREAS = [
  { name: 'Sector 9A', elev: 213, h: 5 },
  { name: 'Bajghera underpass', elev: 216, h: 10 },
  { name: 'Surat Nagar', elev: 217, h: 16 },
  { name: 'Rajendra Park', elev: 219, h: 24 },
  { name: 'Khandsa Road', elev: 223, h: 34 },
  { name: 'Sheetla Mata Road', elev: 227, h: 44 },
  { name: 'Subhash Chowk', elev: 229, h: 55 }
];

// Constants for hidden rules (all ASSUMED)
const RULE_CONSTANTS = {
  designRain: 22,        // mm/h assumed design rain
  drainSiltCoeff: 0.012, // coefficient for silt capacity loss
  backwaterEffect: 0.5,  // how much backwater reduces capacity
  paveCoeff: 0.60,       // runoff coefficient for pavement
  baseRunoff: 0.30,      // base runoff even if unpaved
  catchmentRatio: 15,    // area ratio catchment to pocket
  stormLag: 5,           // minutes from rain onset to water arrival
  noiseLevel: 0.12       // 12% noise on time-to-flood
};

class DataGenerator {
  constructor(seed = 42, numRows = 6000) {
    setSeed(seed);
    this.seed = seed;
    this.numRows = numRows;
    this.data = [];
    this.generate();
  }

  generate() {
    console.log(`Generating ${this.numRows} synthetic scenarios (seed=${this.seed})...`);

    this.data = [];

    for (let i = 0; i < this.numRows; i++) {
      // Draw random values for the five factors
      const I = randomSkewed(5, 60, 1.5);    // Rainfall intensity, skewed towards moderate
      const D = randomInt(1, 8);             // Duration in hours
      const A24 = randomInt(0, 120);         // Rain in last 24h
      const S = randomInt(0, 180);           // Days since desilting
      const P = 0.30 + random() * 0.65;      // Paved share (0.30 to 0.95)

      // Backwater: 0 = clear drain, 1 = fully choked (e.g., Khandsa pinch)
      const B = random();

      // Pick a random area for this row
      const areaIdx = randomInt(0, AREAS.length - 1);
      const area = AREAS[areaIdx];
      const h = area.h;

      // Apply hidden rules to compute flooding
      const row = this.applyRules(I, D, A24, S, P, B, area, h);
      this.data.push(row);
    }

    console.log(`✓ Generated ${this.data.length} rows`);
    this.sanityCheck();
  }

  applyRules(I, D, A24, S, P, B, area, h) {
    const C = RULE_CONSTANTS;

    // Hidden rules: how water depth rises over time
    const silt = Math.min(0.55, C.drainSiltCoeff * S);
    const cap = C.designRain * (1 - silt) * (1 - C.backwaterEffect * B);
    const runoff = Math.min(0.97, C.baseRunoff + C.paveCoeff * P + 0.003 * Math.min(A24, 100));
    const net = Math.max(0, I * runoff - cap);  // mm/h the drain cannot handle
    const rise = net * C.catchmentRatio / 600;   // cm/min of standing water rise

    let timeToFlood = null;
    let flooded = 0;

    if (rise > 0) {
      // Time to reach depth h
      let t0 = C.stormLag + h / rise;  // minutes
      let t = t0 * (1 + randomNormal(0, C.noiseLevel)); // Add noise

      if (t <= D * 60) {
        flooded = 1;
        timeToFlood = Math.round(Math.max(0, t));
      }
    }

    return {
      I: parseFloat(I.toFixed(1)),
      D: D,
      A24: A24,
      S: S,
      P: parseFloat(P.toFixed(2)),
      B: parseFloat(B.toFixed(2)),
      h: h,
      areaName: area.name,
      areaElev: area.elev,
      timeToFlood: timeToFlood,
      flooded: flooded
    };
  }

  sanityCheck() {
    console.log('\n=== Sanity Checks ===');

    // Test 1: 33 mm/h for 4h, dirty drains
    setSeed(42);
    let test1 = [];
    for (let areaIdx = 0; areaIdx < AREAS.length; areaIdx++) {
      const area = AREAS[areaIdx];
      const row = this.applyRules(33, 4, 20, 90, 0.8, 0.5, area, area.h);
      test1.push(row.timeToFlood || 'no flood');
    }
    console.log('Test 1 (33 mm/h, 4h, dirty drains S=90, B=0.5, P=0.8, A24=20):');
    console.log('Expected ~15, 25, 37, 52, 72, 92, 113 min; Got:', test1.join(', '));

    // Test 2: Same with clean drains
    setSeed(42);
    let test2 = [];
    for (let areaIdx = 0; areaIdx < AREAS.length; areaIdx++) {
      const area = AREAS[areaIdx];
      const row = this.applyRules(33, 4, 20, 15, 0.8, 0.1, area, area.h);
      test2.push(row.timeToFlood || 'no flood');
    }
    console.log('Test 2 (33 mm/h, 4h, clean drains S=15, B=0.1):');
    console.log('Expected ~24, 43, 65, 96, 134, 171, 213 min; Got:', test2.join(', '));

    // Test 3: 8 mm/h light rain
    setSeed(42);
    let test3 = [];
    for (let areaIdx = 0; areaIdx < AREAS.length; areaIdx++) {
      const area = AREAS[areaIdx];
      const row = this.applyRules(8, 2, 0, 90, 0.8, 0.5, area, area.h);
      test3.push(row.flooded);
    }
    console.log('Test 3 (8 mm/h light rain):');
    console.log('Expected all 0 (no floods); Got:', test3.join(', '));
  }

  toCSV() {
    if (this.data.length === 0) return '';

    const headers = ['I_mm_per_h', 'D_hours', 'A24_mm', 'S_days', 'P_paved', 'B_backwater', 'h_cm', 'area_name', 'area_elev_m', 'time_to_flood_min', 'flooded'];

    let csv = headers.join(',') + '\n';
    this.data.forEach(row => {
      csv += [
        row.I,
        row.D,
        row.A24,
        row.S,
        row.P,
        row.B,
        row.h,
        '"' + row.areaName + '"',
        row.areaElev,
        row.timeToFlood !== null ? row.timeToFlood : '',
        row.flooded
      ].join(',') + '\n';
    });

    return csv;
  }

  getPreview(limit = 20) {
    return this.data.slice(0, limit);
  }

  getStatistics() {
    const flooded = this.data.filter(r => r.flooded === 1).length;
    const timeToFloodValues = this.data.filter(r => r.timeToFlood !== null).map(r => r.timeToFlood);

    return {
      total: this.data.length,
      flooded: flooded,
      floodedPercent: ((flooded / this.data.length) * 100).toFixed(1),
      timeToFloodMin: timeToFloodValues.length > 0 ? Math.min(...timeToFloodValues) : null,
      timeToFloodMax: timeToFloodValues.length > 0 ? Math.max(...timeToFloodValues) : null,
      timeToFloodAvg: timeToFloodValues.length > 0 ? (timeToFloodValues.reduce((a, b) => a + b) / timeToFloodValues.length).toFixed(0) : null
    };
  }
}

// Global instance
let dataGenerator = null;

function initGenerator(seed = 42, numRows = 6000) {
  dataGenerator = new DataGenerator(seed, numRows);
  return dataGenerator;
}

function getGenerator() {
  if (!dataGenerator) {
    dataGenerator = initGenerator();
  }
  return dataGenerator;
}
