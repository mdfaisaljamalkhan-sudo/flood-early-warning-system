// Cascade: turns predictions into area-by-area flooding timeline

function computeCascade(I, D, A24, S, P, B) {
  // Predict flooding for all 7 areas in elevation order
  const cascadeItems = AREAS.map(area => {
    const result = predictFloodRisk(I, D, A24, S, P, B, area.h);

    return {
      areaName: area.name,
      areaElev: area.elev,
      h: area.h,
      floodChance: result.floodChance,
      timeToFlood: result.timeToFlood,
      confidence: result.confidence,
      floods: result.floodChance > 0.5
    };
  });

  // Sort by time (lowest area first by elevation, but by predicted flood time)
  const floodingAreas = cascadeItems
    .filter(item => item.floods)
    .sort((a, b) => a.timeToFlood - b.timeToFlood);

  // Compute gaps between consecutive floods
  const gaps = [];
  if (floodingAreas.length > 1) {
    for (let i = 1; i < floodingAreas.length; i++) {
      gaps.push({
        fromArea: floodingAreas[i - 1].areaName,
        toArea: floodingAreas[i].areaName,
        gap: floodingAreas[i].timeToFlood - floodingAreas[i - 1].timeToFlood
      });
    }
  }

  return {
    cascadeItems,
    floodingAreas,
    gaps,
    maxTime: Math.max(...cascadeItems.map(c => c.timeToFlood), 0),
    stormDuration: D * 60
  };
}

// Compute action for a given flood chance and confidence
function getAction(floodChance, confidence) {
  if (floodChance >= 0.70) {
    if (confidence === 'High') {
      return { text: 'Deploy pump and crew; public alert', color: 'var(--red)', priority: 'Critical' };
    } else if (confidence === 'Medium') {
      return { text: 'Deploy crew; pre-position pump; public alert', color: 'var(--amber)', priority: 'High' };
    } else {
      return { text: 'Crew on standby; check drain on site', color: 'var(--amber)', priority: 'Medium' };
    }
  } else if (floodChance >= 0.40) {
    if (confidence === 'High') {
      return { text: 'Pre-position pump; inspect inlets', color: 'var(--accent)', priority: 'Medium' };
    } else if (confidence === 'Medium') {
      return { text: 'Inspect inlets; crew on standby', color: 'var(--text-secondary)', priority: 'Low' };
    } else {
      return { text: 'Check drain on site', color: 'var(--text-secondary)', priority: 'Low' };
    }
  } else if (floodChance >= 0.20) {
    return { text: 'Watch sensors', color: 'var(--text-secondary)', priority: 'Monitor' };
  } else {
    return { text: 'No action', color: 'var(--green)', priority: 'Normal' };
  }
}

// Format time for display
function formatTime(minutes) {
  if (minutes === null || minutes === undefined || minutes === 0) {
    return 'No flood';
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

// Confidence color class
function getConfidenceClass(confidence) {
  switch(confidence) {
    case 'High': return 'high';
    case 'Medium': return 'medium';
    case 'Low': return 'low';
    default: return 'medium';
  }
}

// Summary takeaway
function getCascadeSummary(cascadeItems) {
  const floodingAreas = cascadeItems.filter(c => c.floods);

  if (floodingAreas.length === 0) {
    return 'No flooding expected in this scenario';
  }

  const firstArea = floodingAreas[0];
  const lastArea = floodingAreas[floodingAreas.length - 1];

  if (floodingAreas.length === 1) {
    return `Only ${firstArea.areaName} floods (at ${formatTime(firstArea.timeToFlood)})`;
  }

  const totalTime = lastArea.timeToFlood - firstArea.timeToFlood;
  return `${firstArea.areaName} floods first (${formatTime(firstArea.timeToFlood)}); cascade completes in ${formatTime(totalTime)} more (${floodingAreas.length} areas total)`;
}
