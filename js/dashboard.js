// Dashboard logic for duty officers

let overrides = [];

// Initialize
document.addEventListener('DOMContentLoaded', function () {
  renderHotspotCards();
  updateAlertCounts();
  loadOverridesFromStorage();
  renderOverrideLog();
});

// Render hotspot cards for top 6-8 sites
function renderHotspotCards() {
  const topHotspots = HOTSPOTS.slice(0, 7);
  const container = document.getElementById('hotspot-cards');

  container.innerHTML = '';

  topHotspots.forEach((hotspot, idx) => {
    // Simulate current flood risk (illustrative)
    const riskScores = ['red', 'red', 'amber', 'amber', 'yellow', 'green', 'yellow'];
    const confidenceLevels = ['High', 'High', 'Medium', 'High', 'Low', 'High', 'Medium'];
    const status = riskScores[idx];
    const confidence = confidenceLevels[idx];

    const statusColors = {
      red: '#D9534F',
      amber: '#F2A33A',
      yellow: '#F5D547',
      green: '#3FA77A'
    };

    const reasons = [
      'Drain pinch + heavy rain',
      'Underpass + sustained outflow',
      'Sewage backflow risk',
      'Elevated rainfall + poor drainage',
      'Monitoring',
      'Normal conditions',
      'Routine patrol'
    ];

    const html = `
      <div class="card" onclick="showHotspotDetail('${hotspot.id}', '${hotspot.name}', '${status}', '${confidence}')" style="cursor: pointer;">
        <div class="hotspot-card">
          <div class="hotspot-card-status" style="background: ${statusColors[status]}; border: 2px solid white; box-shadow: 0 0 8px ${statusColors[status]}50;"></div>
          <div class="hotspot-card-content">
            <div class="hotspot-card-name">${hotspot.name}</div>
            <div class="hotspot-card-reason">${reasons[idx]}</div>
            <div class="hotspot-card-action">
              <span class="confidence">${confidence}</span>
              <span style="color: #666; font-size: 0.8rem;">Do by 06:00</span>
            </div>
          </div>
        </div>
      </div>
    `;

    container.innerHTML += html;
  });
}

// Update alert count badges
function updateAlertCounts() {
  document.getElementById('count-red').textContent = '3';
  document.getElementById('count-amber').textContent = '5';
  document.getElementById('count-yellow').textContent = '8';
}

// Open hotspot detail drawer
function showHotspotDetail(id, name, status, confidence) {
  document.getElementById('hotspot-detail-name').textContent = name;

  const actions = {
    red: 'Deploy pump and crew; issue public alert via SMS and web',
    amber: 'Pre-position pump unit; inspect inlet for blockages',
    yellow: 'Watch sensors; no immediate action',
    green: 'Monitor; routine patrol'
  };

  document.getElementById('hotspot-action').textContent = actions[status];
  document.getElementById('hotspot-action').style.borderLeft = `4px solid ${
    status === 'red' ? '#D9534F' : status === 'amber' ? '#F2A33A' : '#3FA77A'
  }`;

  openDrawer('hotspot-drawer');
}

// Show override form
function showOverride() {
  document.getElementById('override-form-box').style.display = document.getElementById('override-form-box').style.display === 'none' ? 'block' : 'none';
}

// Submit override
function submitOverride() {
  const name = document.getElementById('override-name').value.trim();
  const reason = document.getElementById('override-reason').value.trim();
  const hotspot = document.getElementById('hotspot-detail-name').textContent;

  if (!name || !reason) {
    alert('Please enter your name and reason');
    return;
  }

  const override = {
    hotspot,
    officer: name,
    reason,
    timestamp: new Date().toLocaleString()
  };

  overrides.push(override);
  localStorage.setItem('overrides', JSON.stringify(overrides));
  renderOverrideLog();

  alert('Override logged and recorded for Commissioner review');
  document.getElementById('override-form-box').style.display = 'none';
  document.getElementById('override-name').value = '';
  document.getElementById('override-reason').value = '';
}

// Load overrides from localStorage
function loadOverridesFromStorage() {
  const stored = localStorage.getItem('overrides');
  overrides = stored ? JSON.parse(stored) : [];
}

// Render override log
function renderOverrideLog() {
  const logContainer = document.getElementById('override-log-display');

  if (overrides.length === 0) {
    logContainer.innerHTML = '<div style="text-align: center; color: #999; font-size: 0.9rem; padding: 1rem;">No overrides logged</div>';
    return;
  }

  logContainer.innerHTML = '<strong style="font-size: 0.9rem; color: #0B2239;">Override Log (every change is recorded)</strong>';
  overrides.forEach(override => {
    const html = `
      <div class="override-entry">
        <strong>${override.hotspot}</strong><br>
        Officer: ${override.officer}<br>
        Reason: ${override.reason}<br>
        <small style="color: #999;">${override.timestamp}</small>
      </div>
    `;
    logContainer.innerHTML += html;
  });
}

// Action buttons
function dispatchCrew() {
  alert('✓ Crew dispatched. Duty JE will coordinate with pump unit.');
}

function escalate() {
  alert('✓ Case escalated to Commissioner dashboard. Available for real-time review.');
}

// Drawer controls
function openDrawer(drawerId) {
  document.getElementById(drawerId).classList.add('open');
}

function closeDrawer(drawerId) {
  document.getElementById(drawerId).classList.remove('open');
}

function showHowActions() {
  openDrawer('how-actions-drawer');
}

// Click outside drawer to close
document.addEventListener('click', (e) => {
  const drawers = document.querySelectorAll('.drawer.open');
  drawers.forEach(drawer => {
    if (e.target === drawer) {
      drawer.classList.remove('open');
    }
  });
});
