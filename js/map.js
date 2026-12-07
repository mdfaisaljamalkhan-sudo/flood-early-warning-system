// Shared Leaflet map utilities

// Initialize base map with Gurugram centre
function initMap(containerId, isDark = false) {
  const map = L.map(containerId).setView([28.46, 77.04], 12);

  // Add OpenStreetMap tiles
  const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    minZoom: 11,
    maxZoom: 16
  });

  tileLayer.addTo(map);

  // Apply dark filter if needed
  if (isDark) {
    document.querySelector(`#${containerId} .leaflet-tile-pane`).style.filter = 'invert(1) hue-rotate(180deg) brightness(0.9) contrast(0.9)';
  }

  return map;
}

// Create hotspot marker
function createHotspotMarker(hotspot, map, onClick) {
  const color = getTierColour(hotspot.tier);
  const marker = L.circleMarker([hotspot.lat, hotspot.lng], {
    radius: 10,
    fillColor: color,
    color: color,
    weight: 2,
    opacity: 1,
    fillOpacity: 0.8,
    className: `hotspot-marker ${hotspot.tier}`
  });

  // Add pulsing animation for red markers
  if (hotspot.tier === "critical" || hotspot.tier === "extreme") {
    marker.getElement()?.classList.add('pulse');
  }

  // Popup content
  const elevText = hotspot.elev ? `${hotspot.elev} m` : "Unknown";
  const legText = hotspot.leg ? `Leg ${hotspot.leg}` : "No drain leg assigned";
  const noteText = hotspot.note ? `<br><small>${hotspot.note}</small>` : "";
  const sourceHTML = `<small><span class="badge ${hotspot.source === 'SOURCED' ? 'sourced' : 'illustrative'}">${hotspot.source}</span></small>`;

  const popupContent = `
    <strong>${hotspot.name}</strong><br>
    <small>Elevation: ${elevText} (SRTM)</small><br>
    <small>Drain: ${legText}</small><br>
    <small>Tier: ${hotspot.tier}</small>
    ${noteText}
    <br><small style="color: #666;">Approximate location</small>
    ${sourceHTML}
  `;

  marker.bindPopup(popupContent);

  if (onClick) {
    marker.on('click', () => onClick(hotspot));
  }

  marker.addTo(map);
  return marker;
}

// Draw drain legs as dashed lines
function drawDrainLegs(drainLegs, map) {
  drainLegs.forEach(leg => {
    const coords = [];

    leg.places.forEach(place => {
      if (place.lat && place.lng) {
        coords.push([place.lat, place.lng]);
      }
    });

    if (leg.endPoint) {
      coords.push([leg.endPoint.lat, leg.endPoint.lng]);
    }

    if (coords.length > 1) {
      const polyline = L.polyline(coords, {
        color: leg.color,
        weight: 2,
        opacity: 0.6,
        dashArray: '5, 5',
        lineCap: 'round'
      });

      polyline.bindPopup(`${leg.name}<br><small>Approximate route, schematic</small>`);
      polyline.addTo(map);
    }
  });
}

// Draw proposed sensor sites
function drawProposedSensors(sensors, map) {
  sensors.forEach(sensor => {
    const marker = L.marker([sensor.lat, sensor.lng], {
      icon: L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9IiMxQjhGQTYiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMiIvPjwvc3ZnPg==',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      })
    });

    let popupText = `<strong>Proposed: ${sensor.name}</strong><br><small>Drain-level node</small>`;
    if (sensor.note) {
      popupText += `<br><small>${sensor.note}</small>`;
    }
    popupText += `<br><small class="badge illustrative">Proposed, 7 of 18 shown</small>`;

    marker.bindPopup(popupText);
    marker.addTo(map);
  });
}

// Draw terrain elevation layer
function drawTerrainLayer(terrain, map) {
  if (!terrain || !terrain.rows) return;

  const bounds = terrain.bounds;
  const cellWidth = (bounds.maxLng - bounds.minLng) / terrain.cols;
  const cellHeight = (bounds.maxLat - bounds.minLat) / terrain.rows;

  const minElev = Math.min(...terrain.data.flat().map(d => d.elevation));
  const maxElev = Math.max(...terrain.data.flat().map(d => d.elevation));

  terrain.data.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (!cell || cell.elevation === null) return;

      const lat1 = bounds.maxLat - r * cellHeight;
      const lat2 = lat1 - cellHeight;
      const lng1 = bounds.minLng + c * cellWidth;
      const lng2 = lng1 + cellWidth;

      const norm = (cell.elevation - minElev) / (maxElev - minElev);
      const hue = (1 - norm) * 240; // blue to red via green, yellow
      const color = `hsl(${hue}, 70%, 50%)`;

      const rect = L.rectangle([[lat2, lng1], [lat1, lng2]], {
        color: color,
        weight: 0,
        opacity: 0,
        fillColor: color,
        fillOpacity: 0.35
      });

      rect.addTo(map);
    });
  });
}

// Draw water flow paths (animated dashes)
function drawWaterPaths(terrain, map) {
  if (!terrain || !terrain.rows) return;

  const bounds = terrain.bounds;
  const cellWidth = (bounds.maxLng - bounds.minLng) / terrain.cols;
  const cellHeight = (bounds.maxLat - bounds.minLat) / terrain.rows;

  let flowLines = [];

  terrain.data.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (!cell || !cell.flow_segments) return;

      cell.flow_segments.forEach(segment => {
        const fromR = Math.floor(segment.from / terrain.cols);
        const fromC = segment.from % terrain.cols;
        const toR = Math.floor(segment.to / terrain.cols);
        const toC = segment.to % terrain.cols;

        const lat1 = bounds.maxLat - fromR * cellHeight;
        const lng1 = bounds.minLng + fromC * cellWidth;
        const lat2 = bounds.maxLat - toR * cellHeight;
        const lng2 = bounds.minLng + toC * cellWidth;

        const weight = Math.min(0.5 + segment.acc / 100, 3);

        const polyline = L.polyline([[lat1, lng1], [lat2, lng2]], {
          color: '#1B8FA6',
          weight: weight,
          opacity: 0.5,
          dashArray: '4, 2',
          lineCap: 'round'
        });

        flowLines.push(polyline);
        polyline.addTo(map);
      });
    });
  });

  // Animate dashes (simplified: just visual movement)
  let offset = 0;
  setInterval(() => {
    offset += 0.5;
    flowLines.forEach(line => {
      line.setStyle({ dashOffset: offset % 10 });
    });
  }, 50);
}

// Update hotspot colors based on rainfall
function updateHotspotColors(map, hotspots, rainfall) {
  map.eachLayer(layer => {
    if (layer instanceof L.CircleMarker) {
      hotspots.forEach(hotspot => {
        if (layer.getLatLng().lat.toFixed(4) === hotspot.lat.toFixed(4) &&
            layer.getLatLng().lng.toFixed(4) === hotspot.lng.toFixed(4)) {

          const rain = computeHotspotRainfall(hotspot, { rainTotal: rainfall });
          const alertState = getAlertState(rain, hotspot.tier);
          const color = {
            red: '#D9534F',
            amber: '#F2A33A',
            yellow: '#F5D547',
            green: '#3FA77A'
          }[alertState];

          layer.setStyle({
            fillColor: color,
            color: color
          });
        }
      });
    }
  });
}

// Create mini map for dashboard
function createMiniMap(containerId, centerLat = 28.46, centerLng = 77.04) {
  const miniMap = L.map(containerId, { zoomControl: false, dragging: false }).setView([centerLat, centerLng], 12);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OSM',
    minZoom: 11,
    maxZoom: 16
  }).addTo(miniMap);

  miniMap.touchZoom.disable();
  miniMap.doubleClickZoom.disable();
  miniMap.scrollWheelZoom.disable();

  return miniMap;
}

// Convert Leaflet map to static image (for fallback)
function captureMapAsImage(map, callback) {
  // Note: requires leaflet-image library; fallback to static image
  callback('/images/basemap-gurugram.png');
}
