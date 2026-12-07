// Replay page logic

let replayMap;
let currentStep = 0;
let isPlaying = false;
let terrainLayer, waterPathsLayer, drainLegsLayer, sensorsLayer;

// Initialize
document.addEventListener('DOMContentLoaded', function () {
  renderWhatHappened();
  updateTimeline(0);
});

// Render "What Happened" column
function renderWhatHappened() {
  const container = document.getElementById('what-happened');

  container.innerHTML = '<div class="illustration"><strong>SOURCED FACTS (from SustainX case brief)</strong></div>';

  WHAT_HAPPENED.forEach(item => {
    const html = `
      <div class="fact-box">
        <strong>${item.time}</strong><br>
        ${item.fact}<br>
        <small style="color: #666;">Source: ${item.source}</small>
      </div>
    `;
    container.innerHTML += html;
  });

  container.innerHTML += `
    <div class="illustration">
      <strong>No sourced record for other times</strong><br>
      <small>System timeline shows what could have been recommended based on the weather event and risk model.</small>
    </div>
  `;
}

// Update timeline view
function updateTimeline(stepIndex) {
  currentStep = parseInt(stepIndex);
  const step = REPLAY_TIMELINE[currentStep];

  document.getElementById('timeline-label').textContent = step.label;

  // This updates the right column with the new timeline state
  // In a full implementation, would also update map visualization
}

// Toggle map visibility
function toggleMap() {
  const mapContainer = document.getElementById('map-container');
  if (mapContainer.style.display === 'none') {
    mapContainer.style.display = 'block';
    if (!replayMap) {
      initializeReplayMap();
    }
  } else {
    mapContainer.style.display = 'none';
  }
}

// Initialize replay map
function initializeReplayMap() {
  replayMap = initMap('replay-map', true); // dark mode

  // Add hotspots
  HOTSPOTS.forEach(hotspot => {
    createHotspotMarker(hotspot, replayMap, (hs) => {
      console.log('Selected hotspot:', hs);
    });
  });

  // Add drain legs by default
  drawDrainLegs(DRAIN_LEGS, replayMap);

  // Create layer references (not yet visible)
  terrainLayer = null;
  waterPathsLayer = null;
  drainLegsLayer = null;
  sensorsLayer = null;
}

// Update map layers based on toggles
function updateMapLayers() {
  if (!replayMap) return;

  const terrainChecked = document.getElementById('terrain-toggle').checked;
  const waterChecked = document.getElementById('water-paths-toggle').checked;
  const drainChecked = document.getElementById('drain-toggle').checked;
  const sensorsChecked = document.getElementById('sensors-toggle').checked;

  // Note: In a full implementation, would add/remove actual layer objects
  // For now, just show/hide existing features

  if (!terrainChecked && terrainLayer) {
    // Hide terrain
  }
  if (terrainChecked && !terrainLayer) {
    // Show terrain (would need to load from terrain.json)
  }

  // Similar for other layers
}

// Play/pause timeline
function playPause() {
  isPlaying = !isPlaying;
  if (isPlaying) {
    playTimeline();
  }
}

// Auto-play through timeline
function playTimeline() {
  const interval = setInterval(() => {
    if (!isPlaying) {
      clearInterval(interval);
      return;
    }

    currentStep++;
    if (currentStep >= REPLAY_TIMELINE.length) {
      currentStep = REPLAY_TIMELINE.length - 1;
      isPlaying = false;
      clearInterval(interval);
      return;
    }

    document.getElementById('timeline-slider').value = currentStep;
    updateTimeline(currentStep);
  }, 2000); // 2 second per step
}

// Reset timeline
function resetTimeline() {
  isPlaying = false;
  currentStep = 0;
  document.getElementById('timeline-slider').value = 0;
  updateTimeline(0);
}

// Listen to slider changes
document.addEventListener('DOMContentLoaded', () => {
  const slider = document.getElementById('timeline-slider');
  if (slider) {
    slider.addEventListener('input', (e) => {
      isPlaying = false; // stop auto-play when user interacts
      updateTimeline(e.target.value);
    });
  }
});
