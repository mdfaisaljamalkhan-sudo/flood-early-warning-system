# Build: Gurugram Flood Forecast System — Interactive Prototype (v3, matches the final deck)

## Purpose

Demo for SustainX 2026 (finals, 8 Dec 2026, 10-minute pitch + 5-minute jury Q&A). Judges include MCG/GMDA officials. The prototype shows what an AI-powered predictive flood system would show MCG, on a real map of Gurugram.

**Non-negotiable rule: every fact on screen is tagged either `SOURCED` or `ILLUSTRATIVE`.** Judges who know the city will test it. Never present a guess as data. Use small badges (teal "SOURCED", amber "ILLUSTRATIVE") next to claims, and a "How to read this" footer on each page.

**Stack:** plain HTML + CSS + vanilla JS + Leaflet (CDN). No framework, no backend, no build step. Must open from the file system or a static host (GitHub Pages).

**Palette:** navy `#0B2239`, teal `#1B8FA6`, amber `#F2A33A`, red `#D9534F`, green `#3FA77A`, light `#EAF3F6`, white. System font stack (Segoe UI).

## Files

```
flood-forecast/
  index.html        landing
  replay.html       "September 1, 2025" replay on the real map
  dashboard.html    duty officer's phone view
  citizen.html      citizen alert page + SMS + IVR
  design.html       gallery of the pitch-deck pictures (see "Pictures" below)
  css/style.css
  js/data.js        hotspots, legs, timeline (below)
  js/map.js         shared Leaflet helpers
  js/replay.js  js/dashboard.js  js/citizen.js
  data/terrain.json real terrain layer (provided, do not regenerate)
  images/           pictures from the pitch deck (provided, do not regenerate)
```

`data/terrain.json` and the `images/` folder are supplied with this prompt (a `prototype-kit` folder). Copy `data/terrain.json` into `data/` and the `images/` folder into the project root. Do not redraw or recreate them.

## The map (this is the important part)

**Basemap:** real OpenStreetMap tiles so the actual roads, sectors and landmarks show.
- Use `https://tile.openstreetmap.org/{z}/{x}/{y}.png` on every page. (CARTO's free tiles now need an API key, so do not use them.)
- For the dark replay page, keep the same tiles and apply a CSS filter on the tile pane: `.leaflet-tile-pane { filter: invert(1) hue-rotate(180deg) brightness(0.9) contrast(0.9); }`
- Attribution control must read: `© OpenStreetMap contributors`. OSM's tile servers are for light use: fine for a demo, but do not add prefetching or bulk loading.
- Centre `[28.46, 77.04]`, zoom 12, min zoom 11, max zoom 16.

**Terrain layer (from `data/terrain.json`)** — real SRTM 30 m elevation sampled on a 40×40 grid (about 500 m spacing), bounds in `bounds`, rows run north to south. Fields: `elevation` (m), `local_relief` (m above/below the surrounding ~3 km average), `flow_segments` (downhill steps with `from`, `to`, `acc` = upstream cell count).
1. **Elevation shading:** draw `elevation` as a semi-transparent canvas/rectangle overlay (Leaflet `L.rectangle` per cell, or one `L.imageOverlay` from an offscreen canvas). Colour ramp: high ground warm/amber, low ground deep teal. Opacity about 0.35 so the street map stays readable. Toggle "Terrain" on/off.
2. **Flow arrows:** draw `flow_segments` as thin polylines with arrowheads, line weight scaled by `acc`. Animate by a moving dash offset in the downhill direction. Toggle "Water paths" on/off. Label this layer: "Where rainwater tends to run, from satellite terrain data".
3. **What this data can and cannot show (state it on the page, one line):** terrain shows the regional fall from the Aravalli side in the south-east (average about 247 m) to the north-west (about 215 m). At 500 m spacing it cannot resolve underpasses or small dips, so it does NOT prove where each hotspot pools. Footer text: "Terrain: SRTM 30 m, about 500 m grid, smoothed. Indicative, not a hydraulic simulation."

**Rising-water animation:** the replay may animate water "rising" at hotspots as rain accumulates. This is `ILLUSTRATIVE`. Show a badge: "Illustrative flood depth, not modelled." Depth should grow with the rainfall curve in the timeline, faster at hotspots tagged `severity: extreme`.

**Drain legs:** do NOT draw polylines as if surveyed. Real drain geometry was not available. Instead:
- Draw each leg as a dashed line through the *confirmed* places below, in the listed order, with a label "Approximate route, schematic". Skip any place with no coordinates.
- Leg 3 (Badshahpur) is the best documented. Legs 1 and 2 have conflicting source descriptions of where they begin, so label their starting end "origin uncertain".
- All legs end at the Najafgarh drain to the north-west (arrow off the map edge toward `[28.52, 76.95]`).

## Hotspot data (`js/data.js`)

Coordinates below are locality centres from OpenStreetMap geocoding; elevations are SRTM 30 m at that point (metres, several metres of error is normal in built-up areas). Both are approximate for a chowk or road, accurate for the locality. Show "Approximate location" in each popup.

```javascript
const HOTSPOTS = [
 // placed: coordinates geocoded, elevation measured. leg from GMDA/NGT filings (2020) where known, else null
 {id:"bajghera",   name:"Bajghera (underpass area)", lat:28.5279,lng:77.0211,elev:216,leg:1,   tier:"critical"},
 {id:"palamvihar", name:"Palam Vihar",               lat:28.4983,lng:77.0203,elev:null,leg:1,  tier:"moderate"},
 {id:"sheetla",    name:"Sheetla Mata Road",         lat:28.4784,lng:77.0305,elev:227,leg:2,   tier:"critical", note:"Sewage overflows into the storm drain (Tribune, Jul 2026)"},
 {id:"sector5",    name:"Sector 5",                  lat:28.4804,lng:77.0191,elev:220,leg:2,   tier:"moderate"},
 {id:"chakkarpur", name:"Sector 28 / Chakkarpur",    lat:28.4730,lng:77.0878,elev:249,leg:2,   tier:"critical"},
 {id:"khandsa",    name:"Khandsa Road area",         lat:28.4533,lng:77.0195,elev:223,leg:3,   tier:"extreme", note:"Drain narrows to about 10 m wide; capacity falls from 2,200 to 700 cusecs (Tribune, 2019). Location is Khandsa Road, not the chowk."},
 {id:"rajiv",      name:"Rajiv Chowk",               lat:28.4466,lng:77.0281,elev:229,leg:null,tier:"critical"},
 {id:"subhash",    name:"Subhash Chowk",             lat:28.4277,lng:77.0371,elev:229,leg:3,   tier:"critical"},
 {id:"vatika",     name:"Vatika Chowk",              lat:28.3967,lng:77.0448,elev:227,leg:3,   tier:"critical"},
 {id:"badshahpur", name:"Badshahpur",                lat:28.3933,lng:77.0484,elev:232,leg:3,   tier:"moderate"},
 {id:"islampur",   name:"Islampur",                  lat:28.4334,lng:77.0370,elev:231,leg:3,   tier:"moderate"},
 {id:"wazirabad",  name:"Wazirabad",                 lat:28.4346,lng:77.0798,elev:239,leg:3,   tier:"moderate"},
 {id:"sushantlok", name:"Sushant Lok",               lat:28.4546,lng:77.0826,elev:242,leg:null,tier:"moderate"},
 {id:"civillines", name:"Civil Lines",               lat:28.4617,lng:77.0339,elev:227,leg:null,tier:"moderate"},
 {id:"patelnagar", name:"Patel Nagar",               lat:28.4656,lng:77.0393,elev:227,leg:null,tier:"moderate"},
 {id:"sector9a",   name:"Sector 9A",                 lat:28.4690,lng:76.9963,elev:213,leg:null,tier:"critical"},
 {id:"sector37",   name:"Sector 37",                 lat:28.4343,lng:76.9993,elev:220,leg:3,   tier:"moderate"},
 {id:"sector39",   name:"Sector 39",                 lat:28.4424,lng:77.0505,elev:237,leg:null,tier:"moderate"},
 {id:"rajendrapark",name:"Rajendra Park",            lat:28.4938,lng:77.0058,elev:219,leg:null,tier:"moderate"},
 {id:"suratnagar", name:"Surat Nagar",               lat:28.4835,lng:77.0024,elev:217,leg:null,tier:"moderate"}
];

// NOT PLACED: public sources name these but no coordinates could be verified.
// Do NOT invent coordinates. List them in a "Locations awaiting coordinates" side panel and leave them off the map.
// Owner will add lat/lng later by right-clicking each place on OpenStreetMap or Google Maps.
const UNPLACED = [
 {name:"Hero Honda Chowk / NH-48", leg:3, note:"Backflow from the drain reported (Tribune, 2019)"},
 {name:"Narsinghpur", leg:3, note:"Lowest point on the Delhi-Gurugram Expressway; 700 m link to Leg 3 built, left GMDA's vulnerable list Jul 2026"},
 {name:"Jwala Mill Road", leg:null, note:"On GMDA's vulnerable list, Jul 2026"},
 {name:"Laxman Vihar", leg:null, note:"On GMDA's vulnerable list, Jul 2026"},
 {name:"Krishna Chowk", leg:null, note:"On GMDA's vulnerable list, Jul 2026"},
 {name:"Ghata (Aravalli foothills)", leg:3, note:"Start of Leg 3"}
];
```

The `tier` field is the project's own working label, not an official severity. Add a legend line: "Working risk tier by the team, not official MCG/GMDA classification." The only official figures are 159 hotspots (4 extremely critical, 39 critical, 56 moderate, 60 low-risk; Tribune, 19 Apr 2026).

## Proposed sensor layer (optional toggle on replay.html and the dashboard mini map)

From the deck: the pilot network is 18 drain-level nodes, 8 rain gauges (one per MCG zone), 16 underpass depth boards. Only 7 node positions can be drawn honestly. Draw a small square marker, labelled "Proposed drain-level node", at these hotspot coordinates from `HOTSPOTS`: bajghera, sheetla, chakkarpur, rajiv, subhash, vatika, and khandsa (the Khandsa node is a proposal; the plan puts one on each side of the pinch point, so draw it as "Khandsa pinch: node each side"). Badge: "Proposed sites, 7 of 18 shown. Rest to be sited with MCG/GMDA." Do not draw rain gauges (sites are to be fixed with zone engineers).

## Page: replay.html — September 1, 2025

Split view on the dark real map, timeline slider across the bottom, two columns on the right: **What happened** and **What the system would have shown**.

**What happened column: ONLY use these facts, each badged SOURCED:**
- 133 mm of rain in four hours on 1 September 2025
- A 20 km traffic jam
- A 51-hour power outage
(Source: SustainX 2026 case brief.) Do not add any other "actual" events, times or crew behaviour. Where there is no sourced fact for a time step, show "No sourced record for this hour".

**What the system would have shown column: all ILLUSTRATIVE, badge it amber.** Build a 10-step timeline from T-24 h to T+12 h relative to the start of heavy rain (use relative labels "T-24h", "T-12h", "T-6h", "T-0", "T+1h" … not clock times). At each step show: rising rainfall total (curve ending at 133 mm over 4 hours), the colour of each hotspot (green/yellow/amber/red by the team's tier and the rain so far), the recommended action text ("Pre-position pump", "Close underpass", "Send citizen SMS"), and the number of hotspots at red. Use illustrative-flood-depth animation here.

Add one prominent sentence above the columns: "Left: reported facts. Right: what our design would have recommended, illustrative." and a comparison card at the end: "Warning lead time: the system issues first alerts about 24 hours before heavy rain (design target, to be proven in pilot)."

Map layers toggles: Terrain, Water paths, Drain legs (dashed, approximate), Hotspots, Proposed sensors. Clicking a hotspot opens a popup with name, elevation (SRTM), drain leg (if known, source "GMDA/NGT filing 2020"), note, "Approximate location".

## Page: dashboard.html — Duty officer's phone

Mobile first (max-width 480 px, phone frame on desktop), light basemap in the mini map. Top: forecast banner "IMD forecast (illustrative): heavy rain in next 12 hours", "Next update in 45 min". Then an alert summary (how many red / amber). Then ranked hotspot cards built from `HOTSPOTS` (use 6–8 placed hotspots): colour badge, name, one-line reason, confidence pill (High/Medium/Low), recommended action and "do by" time. Tap to expand: mini map, "Nearest pump: Pump Unit [n] — ILLUSTRATIVE", crew placeholder "Duty JE (name from roster)", and three buttons: Dispatch crew / Override (enter reason) / Escalate.

**Action rule (show it in a "How actions are chosen" drawer):**

| Flood chance | High confidence | Medium | Low |
|---|---|---|---|
| Red 70%+ | Deploy pump and crew; public alert | Deploy crew; pre-position pump; public alert | Crew standby; check drain on site |
| Amber 40–69% | Pre-position pump; inspect inlets | Inspect inlets; crew standby | Check drain on site |
| Yellow 20–39% | Watch sensors | Watch sensors | No action |

Confidence: High = fresh sensors + steady forecast + past record; Medium = one missing; Low = two or more missing. These are starting values, tuned in the pilot. Badge ILLUSTRATIVE.

**Override log (the political-influence answer):** the Override button opens a form (officer name, reason, which hotspot). Submitting appends to an on-page "Override log" list and keeps it in `localStorage`. Footer line: "Every override is recorded with name, reason and time, and shown to the Commissioner's dashboard." Also show a fixed rule: dispatch order follows the risk ranking; any change to that order requires an entry in this log.

**Fair-rule card on the dashboard ("Same rule for every sector"):** show the six safeguards as a list: one public formula (rank = flood chance × impact); requests from RWAs or councillors are logged as tickets and cannot change pump order; a change of order needs a written reason and a second senior officer; red areas are on the public map; same alert, same time, to councillors, RWAs and officers; a monthly report is published. Badge: ILLUSTRATIVE design proposal. Add the line "This does not remove pressure. It makes any exception visible, recorded and costly to ask for."

Fallback line: "If the system or sensors fail, MCG falls back to its standing hotspot roster."

## Page: citizen.html

Light map showing only red/amber hotspots. Alert cards (road name, risk, time window, "Avoid / Expect delays"). An SMS mock in a phone frame, for example:
`MCG Alert: Heavy rain expected. Avoid [road names] [time window]. Updates: mcg.gov.in/flood`
(Use a placeholder URL clearly marked "example".) Replace the example above with the deck's wording: `FLOOD WARNING: Heavy rain likely 6PM-12AM today. Avoid Khandsa Rd and Subhash Chowk underpass. Info: [link, example] Helpline [number to confirm]` and the Hindi version `जलभराव चेतावनी: आज शाम 6 से रात 12 बजे तक खांडसा रोड और सुभाष चौक अंडरपास से बचें। सहायता [नंबर पुष्टि होना बाकी]`. Show "English: 1 message. Hindi: 2 messages". Mark both ILLUSTRATIVE; the helpline number is not confirmed, so leave the placeholder. An IVR script card (Hindi / English menu, risk list, "press 9 to report waterlogging"). **Alert ladder card (from the deck):** Watch (amber, 40–69%): web page, WhatsApp on request only. Warning (red, 70%+, medium confidence): location SMS in the affected area only. Act (red, 70%+, high confidence): SMS, cell broadcast, voice line, street boards. Add a "Channels" row: location SMS and cell broadcast via NDMA/C-DOT SACHET (who can send is to be confirmed: MCG, GMDA or Haryana SDMA), voice line, WhatsApp, web page, street boards. Badge the SACHET sender question "TO CONFIRM".

A "Handling false alarms" section: every alert and outcome is logged; thresholds are reviewed after repeated false alarms; a monthly accuracy report (hit rate and false alarm ratio) is published. Do NOT show a made-up hit-rate figure; show "Target to be set in pilot" instead.

## Pictures (images/, supplied)

These are rendered slides from the pitch deck. Use them as is. Do not crop away their source notes.

| File | Use it for |
|---|---|
| `images/basemap-gurugram.png` | Static fallback if OSM tiles fail to load (show behind the map container) and the hero image on `index.html` |
| `images/02-map-khandsa.png` | Hero on `design.html`; caption "Where rain runs and backs up" |
| `images/12-terrain.png` | Terrain section on `replay.html` below the map, caption "Terrain: water runs south-east to north-west" |
| `images/03-risk-confidence.png` | Drawer image beside the "How actions are chosen" table on `dashboard.html` |
| `images/04-sensor-map.png`, `images/05-cost-table.png` | Sensor section on `design.html` |
| `images/06-resident-view.png`, `images/07-alert-ladder.png` | `citizen.html` header and ladder card |
| `images/08-fair-rule.png`, `images/20-sop-timeline.png`, `images/21-dispatch-sheet.png` | `design.html` operations section |
| `images/09-pilot-cost.png`, `images/25-cost-method.png` | `design.html` cost section |
| every other numbered file | `design.html` gallery, "More slides" collapsible |

`design.html`: a simple responsive gallery with the five deliverables as headings (1 Drainage topology: 02, 12, 13; 2 AI system: 03, 16; 3 Operations: 19, 20, 21, 08; 4 Sensors and cost: 04, 05, 17, 09; 5 Citizen alerts: 06, 07, 18). Click an image to open it full size in a lightbox. Add `alt` text from the slide title. Use `loading="lazy"`. Pictures are about 60–250 KB each, so this page is allowed to be heavier than the others.

## Design rules

1. Mobile-first for dashboard and citizen pages (test at 375 px); replay is for a laptop projector (1280 × 720 minimum, large text).
2. No lorem ipsum. Plain words for officers: High / Medium / Low, "Deploy pump by 06:00".
3. Subtle animation only: pulsing red markers, smooth colour transitions, moving dashes for water paths.
4. Footer on every page: "ABHIMANYU DUO | SustainX 2026 | Prototype. Not connected to live data."
5. Accessibility: colour is never the only signal (add text or icon for risk level), contrast ratio 4.5:1 for text.
6. Keep page weight small on `dashboard.html` and `citizen.html` (they use only the map and, at most, one picture). Only `design.html` and the hero may use the supplied pictures.

## Self-check before finishing

- Open each page, confirm no console errors, the map tiles load, terrain and water-path toggles work.
- Search the code for any coordinates, elevations or numbers not listed in this prompt; remove or tag them ILLUSTRATIVE.
- Confirm the "What happened" column contains only the three sourced facts.
- Confirm the UNPLACED places are not on the map.
- Confirm every file in `images/` loads and `design.html` has no broken image.
- Report back a list of every item tagged ILLUSTRATIVE so the owner can brief the team.
