// Alert chain state machine: camera trigger → pump controller

class AlertChain {
  constructor() {
    this.steps = [
      { step: 1, name: 'Camera Trigger', status: 'pending', time: null, data: null },
      { step: 2, name: 'Cross-Check', status: 'pending', time: null, data: null },
      { step: 3, name: 'Operator Confirms', status: 'pending', time: null, data: null },
      { step: 4, name: 'Pump Running', status: 'pending', time: null, data: null }
    ];

    this.currentStep = 0;
    this.eventLog = [];
    this.pumpRunning = false;
    this.autoApproveEnabled = false;
    this.radarAgrees = false;
    this.crossCheckConfidence = 'High';
  }

  triggerCamera(areaName) {
    this.reset();
    this.steps[0].status = 'active';
    this.steps[0].time = new Date().toLocaleTimeString();
    this.steps[0].data = { area: areaName, source: 'Camera' };
    this.currentStep = 0;

    this.addLog('Camera trigger', `Water detected at ${areaName}`, 'Camera');
    this.advanceToNextStep();
  }

  advanceToNextStep() {
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
      this.steps[this.currentStep].status = 'active';
      this.steps[this.currentStep].time = new Date().toLocaleTimeString();

      if (this.currentStep === 1) {
        this.performCrossCheck();
      } else if (this.currentStep === 2) {
        if (this.autoApproveEnabled && this.radarAgrees) {
          // Auto-approve if enabled and radar agrees
          this.approveDispatch('AUTO');
        }
      }
    }
  }

  performCrossCheck() {
    // Simulated: radar node at the site
    this.radarAgrees = true; // Demo: radar always confirms

    if (this.radarAgrees) {
      this.crossCheckConfidence = 'High';
      this.steps[1].data = { result: 'Agrees', confidence: 'High', source: 'Drain-level radar node' };
      this.addLog('Cross-check', 'Radar node confirms: HIGH confidence', 'System');
      this.advanceToNextStep();
    } else {
      this.crossCheckConfidence = 'Low';
      this.steps[1].data = { result: 'Offline or disagrees', confidence: 'Low', action: 'Check on site' };
      this.addLog('Cross-check', 'Radar node offline or disagreement: LOW confidence', 'System');
      this.steps[1].status = 'paused';
      return; // Pause chain for manual review
    }
  }

  approveDispatch(operator = 'MCG Officer') {
    this.steps[2].status = 'active';
    this.steps[2].time = new Date().toLocaleTimeString();
    this.steps[2].data = { approved: true, operator };

    this.addLog('Operator approval', `Dispatch confirmed by ${operator}`, operator);

    // Start pump
    this.startPump();
  }

  rejectDispatch(operator = 'MCG Officer', reason = 'No visible water on site') {
    this.steps[2].status = 'rejected';
    this.steps[2].data = { approved: false, operator, reason };

    this.addLog('Operator rejection', `Alert dismissed: ${reason}`, operator);
    this.reset();
  }

  startPump() {
    this.steps[3].status = 'active';
    this.steps[3].time = new Date().toLocaleTimeString();
    this.steps[3].data = {
      device: 'pump-ctrl-07',
      status: 'Online',
      command: { device: 'pump-ctrl-07', cmd: 'START' },
      relayState: 'Closed',
      pumpState: 'Running'
    };

    this.pumpRunning = true;
    this.addLog('Pump start', 'Relay closed, pump running', 'pump-ctrl-07');
  }

  stopPump() {
    if (this.pumpRunning) {
      this.steps[3].data.pumpState = 'Stopped';
      this.steps[3].data.relayState = 'Open';
      this.pumpRunning = false;

      this.addLog('Pump stop', 'Relay open, pump stopped (manual override)', 'Operator');
    }
  }

  reset() {
    this.steps = this.steps.map(s => ({
      ...s,
      status: 'pending',
      time: null,
      data: null
    }));
    this.currentStep = 0;
    this.pumpRunning = false;
  }

  addLog(event, description, source) {
    const time = new Date().toLocaleTimeString();
    this.eventLog.push({ time, event, description, source });

    // Keep localStorage in sync
    this.saveLog();
  }

  saveLog() {
    try {
      localStorage.setItem('alertChainLog', JSON.stringify(this.eventLog));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }

  loadLog() {
    try {
      const saved = localStorage.getItem('alertChainLog');
      if (saved) {
        this.eventLog = JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Could not load from localStorage:', e);
    }
  }

  getLogAsCSV() {
    let csv = 'Time,Event,Description,Source\n';
    this.eventLog.forEach(entry => {
      csv += `"${entry.time}","${entry.event}","${entry.description}","${entry.source}"\n`;
    });
    return csv;
  }

  setAutoApprove(enabled, siteId = null) {
    this.autoApproveEnabled = enabled;
    this.addLog('Config', `Auto-approve ${enabled ? 'enabled' : 'disabled'} for ${siteId || 'all sites'}`, 'Operator');
  }

  getState() {
    return {
      steps: this.steps,
      currentStep: this.currentStep,
      pumpRunning: this.pumpRunning,
      autoApproveEnabled: this.autoApproveEnabled,
      eventLog: this.eventLog
    };
  }
}

let alertChain = new AlertChain();

function initChain() {
  alertChain = new AlertChain();
  alertChain.loadLog();
  return alertChain;
}

function getChain() {
  return alertChain;
}
