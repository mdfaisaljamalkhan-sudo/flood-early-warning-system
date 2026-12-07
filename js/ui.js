// UI utilities and helpers

function downloadCSV(csv, filename) {
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

function downloadJSON(data, filename) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

function formatDateTime(date) {
  return date.toLocaleString();
}

function formatNumber(n, decimals = 0) {
  return n.toLocaleString('en-US', { maximumFractionDigits: decimals });
}

function percentToWidth(percent, maxPercent = 100) {
  return Math.min(100, (percent / maxPercent) * 100);
}

// Draw inline SVG bar chart for feature importance
function drawImportanceChart(container, importances, labels) {
  const maxImportance = Math.max(...importances);

  let svg = `<svg width="100%" height="${labels.length * 40}" xmlns="http://www.w3.org/2000/svg">`;

  importances.forEach((importance, i) => {
    const y = i * 40 + 10;
    const barWidth = (importance / maxImportance) * 400;
    const barColor = importance > 20 ? 'var(--accent)' : 'rgba(31,78,121,0.3)';

    svg += `
      <text x="0" y="${y + 15}" font-size="12" fill="var(--ink)" text-anchor="end" dx="-10">${labels[i]}</text>
      <rect x="80" y="${y}" width="${barWidth}" height="20" fill="${importance > 20 ? '#1F4E79' : '#D9D2C3'}" />
      <text x="${80 + barWidth + 5}" y="${y + 15}" font-size="12" fill="var(--ink)">${importance.toFixed(1)}%</text>
    `;
  });

  svg += `</svg>`;
  container.innerHTML = svg;
}

// Draw inline SVG cascading timeline
function drawCascadeTimeline(container, cascadeItems, maxTime = 200) {
  const itemHeight = 50;
  const svgHeight = cascadeItems.length * itemHeight + 40;
  const timelineWidth = 500;

  let svg = `<svg width="100%" viewBox="0 0 700 ${svgHeight}" xmlns="http://www.w3.org/2000/svg">`;

  cascadeItems.forEach((item, i) => {
    const y = 20 + i * itemHeight;

    // Area name
    svg += `<text x="0" y="${y + 20}" font-size="13" font-weight="600" fill="var(--ink)">${item.areaName}</text>`;

    if (item.floods) {
      const barWidth = (item.timeToFlood / maxTime) * timelineWidth;
      const barColor = item.floodChance > 0.7 ? '#B3382C' : (item.floodChance > 0.4 ? '#C98A1B' : '#D9D2C3');

      // Bar
      svg += `<rect x="150" y="${y + 5}" width="${barWidth}" height="20" fill="${barColor}" />`;

      // Time label
      svg += `<text x="${150 + barWidth + 10}" y="${y + 20}" font-size="12" font-weight="600" fill="var(--ink)">${item.timeToFlood} min</text>`;

      // Confidence
      svg += `<text x="${150 + barWidth + 100}" y="${y + 20}" font-size="11" fill="var(--text-secondary)">${item.confidence}</text>`;
    } else {
      svg += `<text x="150" y="${y + 20}" font-size="12" fill="var(--text-secondary)">No flood expected</text>`;
    }
  });

  svg += `</svg>`;
  container.innerHTML = svg;
}

// Draw water level pole (SVG)
function drawWaterPole(container, waterLevel) {
  // Simple pole with red band and water
  const poleHeight = 300;
  const bandTop = 200;      // Red band starts here
  const bandBottom = 230;   // Red band ends
  const roadY = 280;

  const waterY = roadY - waterLevel;

  let svg = `<svg width="400" height="350" xmlns="http://www.w3.org/2000/svg" style="border: 1px solid var(--hairline);">`;

  // Road
  svg += `<rect x="0" y="${roadY}" width="400" height="70" fill="#AAA" />`;
  svg += `<line x1="0" y1="${roadY}" x2="400" y2="${roadY}" stroke="#999" stroke-width="2" stroke-dasharray="5,5" />`;

  // Pole
  svg += `<rect x="150" y="20" width="100" height="${poleHeight}" fill="#8B7355" />`;

  // Red band
  svg += `<rect x="140" y="${bandTop}" width="120" height="${bandBottom - bandTop}" fill="#B3382C" />`;

  // Water
  if (waterLevel > 0) {
    svg += `<rect x="80" y="${waterY}" width="240" height="${roadY - waterY}" fill="rgba(27,143,166,0.3)" />`;
    svg += `<line x1="80" y1="${waterY}" x2="320" y2="${waterY}" stroke="#1B8FA6" stroke-width="2" />`;
  }

  // Labels
  svg += `<text x="200" y="${roadY + 30}" font-size="12" text-anchor="middle" fill="#333">Road level</text>`;
  svg += `<text x="200" y="${bandTop - 10}" font-size="11" text-anchor="middle" fill="var(--ink)">Red band (alert level)</text>`;

  svg += `</svg>`;
  container.innerHTML = svg;
}

// Initialize tooltips
function initTooltips() {
  const tooltips = document.querySelectorAll('[data-tooltip]');
  tooltips.forEach(el => {
    el.addEventListener('mouseenter', (e) => {
      const tooltip = document.createElement('div');
      tooltip.className = 'tooltip';
      tooltip.textContent = e.target.dataset.tooltip;
      tooltip.style.position = 'absolute';
      tooltip.style.background = 'var(--ink)';
      tooltip.style.color = 'white';
      tooltip.style.padding = '0.5rem';
      tooltip.style.borderRadius = '2px';
      tooltip.style.fontSize = '0.8rem';
      tooltip.style.maxWidth = '200px';
      tooltip.style.zIndex = '1000';

      document.body.appendChild(tooltip);

      const rect = e.target.getBoundingClientRect();
      tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';
      tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';

      el.addEventListener('mouseleave', () => tooltip.remove());
    });
  });
}

// Debounce function
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

// Initialize page
function initPage() {
  console.log('Initializing page...');

  // Generate synthetic data
  initGenerator(42, 6000);

  // Train models
  const gen = getGenerator();
  trainModels(gen);

  console.log('✓ Page ready');
}
