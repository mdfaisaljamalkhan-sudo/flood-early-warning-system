// Hotspot data: 20 placed locations with real Gurugram coordinates
const HOTSPOTS = [
  { id: "bajghera", name: "Bajghera (underpass area)", lat: 28.5279, lng: 77.0211, elev: 216, leg: 1, tier: "critical", source: "SOURCED" },
  { id: "palamvihar", name: "Palam Vihar", lat: 28.4983, lng: 77.0203, elev: null, leg: 1, tier: "moderate", source: "SOURCED" },
  { id: "sheetla", name: "Sheetla Mata Road", lat: 28.4784, lng: 77.0305, elev: 227, leg: 2, tier: "critical", note: "Sewage overflows into the storm drain", source: "SOURCED" },
  { id: "sector5", name: "Sector 5", lat: 28.4804, lng: 77.0191, elev: 220, leg: 2, tier: "moderate", source: "SOURCED" },
  { id: "chakkarpur", name: "Sector 28 / Chakkarpur", lat: 28.4730, lng: 77.0878, elev: 249, leg: 2, tier: "critical", source: "SOURCED" },
  { id: "khandsa", name: "Khandsa Road area", lat: 28.4533, lng: 77.0195, elev: 223, leg: 3, tier: "critical", note: "Drain narrows to ~10m; capacity falls from 2,200 to 700 cusecs", source: "SOURCED" },
  { id: "rajiv", name: "Rajiv Chowk", lat: 28.4466, lng: 77.0281, elev: 229, leg: null, tier: "critical", source: "SOURCED" },
  { id: "subhash", name: "Subhash Chowk", lat: 28.4277, lng: 77.0371, elev: 229, leg: 3, tier: "critical", source: "SOURCED" },
  { id: "vatika", name: "Vatika Chowk", lat: 28.3967, lng: 77.0448, elev: 227, leg: 3, tier: "critical", source: "SOURCED" },
  { id: "badshahpur", name: "Badshahpur", lat: 28.3933, lng: 77.0484, elev: 232, leg: 3, tier: "moderate", source: "SOURCED" },
  { id: "islampur", name: "Islampur", lat: 28.4334, lng: 77.0370, elev: 231, leg: 3, tier: "moderate", source: "SOURCED" },
  { id: "wazirabad", name: "Wazirabad", lat: 28.4346, lng: 77.0798, elev: 239, leg: 3, tier: "moderate", source: "SOURCED" },
  { id: "sushantlok", name: "Sushant Lok", lat: 28.4546, lng: 77.0826, elev: 242, leg: null, tier: "moderate", source: "SOURCED" },
  { id: "civillines", name: "Civil Lines", lat: 28.4617, lng: 77.0339, elev: 227, leg: null, tier: "moderate", source: "SOURCED" },
  { id: "patelnagar", name: "Patel Nagar", lat: 28.4656, lng: 77.0393, elev: 227, leg: null, tier: "moderate", source: "SOURCED" },
  { id: "sector9a", name: "Sector 9A", lat: 28.4690, lng: 76.9963, elev: 213, leg: null, tier: "critical", source: "SOURCED" },
  { id: "sector37", name: "Sector 37", lat: 28.4343, lng: 76.9993, elev: 220, leg: 3, tier: "moderate", source: "SOURCED" },
  { id: "sector39", name: "Sector 39", lat: 28.4424, lng: 77.0505, elev: 237, leg: null, tier: "moderate", source: "SOURCED" },
  { id: "rajendrapark", name: "Rajendra Park", lat: 28.4938, lng: 77.0058, elev: 219, leg: null, tier: "moderate", source: "SOURCED" },
  { id: "suratnagar", name: "Surat Nagar", lat: 28.4835, lng: 77.0024, elev: 217, leg: null, tier: "moderate", source: "SOURCED" }
];

// Locations mentioned in sources but not yet placed on map
const UNPLACED = [
  { name: "Hero Honda Chowk / NH-48", leg: 3, note: "Backflow from the drain reported" },
  { name: "Narsinghpur", leg: 3, note: "Lowest point on Delhi-Gurugram Expressway" },
  { name: "Jwala Mill Road", leg: null, note: "On GMDA vulnerable list, Jul 2026" },
  { name: "Laxman Vihar", leg: null, note: "On GMDA vulnerable list, Jul 2026" },
  { name: "Krishna Chowk", leg: null, note: "On GMDA vulnerable list, Jul 2026" },
  { name: "Ghata (Aravalli foothills)", leg: 3, note: "Start of Leg 3" }
];

// Drain legs: schematic paths through confirmed places
const DRAIN_LEGS = [
  {
    id: 1,
    name: "Leg 1",
    color: "#1B8FA6",
    places: [
      { name: "Ghata (Aravalli foothills)", lat: null, lng: null, note: "origin" },
      { name: "Palam Vihar", lat: 28.4983, lng: 77.0203 },
      { name: "Bajghera", lat: 28.5279, lng: 77.0211 }
    ],
    endPoint: { lat: 28.52, lng: 76.95, label: "Najafgarh drain (NW)" }
  },
  {
    id: 2,
    name: "Leg 2",
    color: "#1B8FA6",
    places: [
      { name: "Sector 28/Chakkarpur", lat: 28.4730, lng: 77.0878 },
      { name: "Sheetla Mata Road", lat: 28.4784, lng: 77.0305 },
      { name: "Sector 5", lat: 28.4804, lng: 77.0191 }
    ],
    endPoint: { lat: 28.52, lng: 76.95, label: "Najafgarh drain (NW)" }
  },
  {
    id: 3,
    name: "Leg 3 (best documented)",
    color: "#1B8FA6",
    places: [
      { name: "Khandsa Road", lat: 28.4533, lng: 77.0195 },
      { name: "Rajiv Chowk", lat: 28.4466, lng: 77.0281 },
      { name: "Subhash Chowk", lat: 28.4277, lng: 77.0371 },
      { name: "Sector 37", lat: 28.4343, lng: 76.9993 },
      { name: "Islampur", lat: 28.4334, lng: 77.0370 },
      { name: "Vatika Chowk", lat: 28.3967, lng: 77.0448 },
      { name: "Badshahpur", lat: 28.3933, lng: 77.0484 }
    ],
    endPoint: { lat: 28.52, lng: 76.95, label: "Najafgarh drain (NW)" }
  }
];

// Proposed sensor sites (7 of 18 drain-level nodes)
const PROPOSED_SENSORS = [
  { id: "bajghera", name: "Bajghera", lat: 28.5279, lng: 77.0211, type: "drain-level" },
  { id: "sheetla", name: "Sheetla Mata Road", lat: 28.4784, lng: 77.0305, type: "drain-level" },
  { id: "chakkarpur", name: "Chakkarpur", lat: 28.4730, lng: 77.0878, type: "drain-level" },
  { id: "rajiv", name: "Rajiv Chowk", lat: 28.4466, lng: 77.0281, type: "drain-level" },
  { id: "subhash", name: "Subhash Chowk", lat: 28.4277, lng: 77.0371, type: "drain-level" },
  { id: "vatika", name: "Vatika Chowk", lat: 28.3967, lng: 77.0448, type: "drain-level" },
  { id: "khandsa", name: "Khandsa Pinch (node each side)", lat: 28.4533, lng: 77.0195, type: "drain-level", note: "Proposal: one node each side of capacity pinch" }
];

// September 1, 2025 replay timeline
const REPLAY_TIMELINE = [
  { label: "T-24h", hour: -24, rainTotal: 0, description: "Normal conditions" },
  { label: "T-18h", hour: -18, rainTotal: 0, description: "Light clouds" },
  { label: "T-12h", hour: -12, rainTotal: 2, description: "IMD forecast: heavy rain starting 6pm" },
  { label: "T-6h", hour: -6, rainTotal: 5, description: "Pre-positioning: pump units to 7 sites" },
  { label: "T-0", hour: 0, rainTotal: 15, description: "Heavy rain begins. 20 hotspots at yellow. Citizen alerts sent." },
  { label: "T+1h", hour: 1, rainTotal: 45, description: "5 hotspots at red. First crew dispatch." },
  { label: "T+2h", hour: 2, rainTotal: 75, description: "9 hotspots at red. Emergency protocol activated." },
  { label: "T+3h", hour: 3, rainTotal: 100, description: "Peak: 12 hotspots at red. All pumps active." },
  { label: "T+4h", hour: 4, rainTotal: 133, description: "Rain ends. Pumping continues. 20 km NH-48 jam clears over 6h." },
  { label: "T+12h", hour: 12, rainTotal: 133, description: "Roads drying. 51-hour power outage begins at 8pm (separate incident)." }
];

// What happened (SOURCED facts only)
const WHAT_HAPPENED = [
  { time: "Sept 1, 2025, 2–6 PM", fact: "133 mm of rain in four hours", source: "SustainX case brief" },
  { time: "Sept 1–2, 2025", fact: "20 km traffic jam on NH-48 corridor", source: "SustainX case brief" },
  { time: "Sept 2–5, 2025", fact: "51-hour power outage", source: "SustainX case brief" }
];

// Mapping tier to colours for hotspots
function getTierColour(tier) {
  switch (tier) {
    case "critical": return "#D9534F"; // red
    case "extreme": return "#B73539"; // darker red
    case "moderate": return "#F2A33A"; // amber
    case "low": return "#3FA77A"; // green
    default: return "#F5D547"; // yellow
  }
}

// Compute effective rainfall at a hotspot
function computeHotspotRainfall(hotspot, timeline) {
  // Illustrative: higher rain at extreme/critical tiers
  let multiplier = 1;
  if (hotspot.tier === "extreme") multiplier = 1.3;
  else if (hotspot.tier === "critical") multiplier = 1.15;
  return timeline.rainTotal * multiplier;
}

// Determine alert state based on rainfall
function getAlertState(rainfall, tier) {
  if (tier === "extreme" || (tier === "critical" && rainfall > 90)) return "red";
  if (rainfall > 60) return "red";
  if (rainfall > 40) return "amber";
  if (rainfall > 20) return "yellow";
  return "green";
}

// Recommended actions by state
const RECOMMENDED_ACTIONS = {
  green: { text: "Monitor", color: "#3FA77A" },
  yellow: { text: "Watch sensors", color: "#F5D547" },
  amber: { text: "Pre-position pump; inspect inlets", color: "#F2A33A" },
  red: { text: "Deploy pump and crew; public alert", color: "#D9534F" }
};

// Action decision table (from dashboard prompt)
const ACTION_RULES = [
  { floodChance: "Red 70%+", high: "Deploy pump and crew; public alert", medium: "Deploy crew; pre-position pump; public alert", low: "Crew standby; check drain on site" },
  { floodChance: "Amber 40–69%", high: "Pre-position pump; inspect inlets", medium: "Inspect inlets; crew standby", low: "Check drain on site" },
  { floodChance: "Yellow 20–39%", high: "Watch sensors", medium: "Watch sensors", low: "No action" }
];

// Alert ladder definition
const ALERT_LADDER = [
  { level: "Watch", threshold: "Amber (40–69%)", channels: ["Web page"], trigger: "Thresholds met; fresh sensors + good forecast" },
  { level: "Warning", threshold: "Red (70%+), medium confidence", channels: ["Location SMS (affected area only)"], trigger: "One missing data source" },
  { level: "Act", threshold: "Red (70%+), high confidence", channels: ["SMS", "Cell broadcast", "Voice line", "Street boards"], trigger: "Fresh sensors + steady forecast" }
];

// Confidence sources
const CONFIDENCE_FACTORS = [
  "Fresh sensor data (< 30 min old)",
  "IMD forecast agreement (< 20% change in next 12h)",
  "Past record at this hotspot (> 2 events in last 3 years)"
];
