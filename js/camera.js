// Water detection via background subtraction and distortion analysis

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

class CameraDetector {
  constructor(videoElementId, canvasElementId) {
    this.videoEl = document.getElementById(videoElementId);
    this.canvasEl = document.getElementById(canvasElementId);
    this.ctx = this.canvasEl ? this.canvasEl.getContext('2d') : null;

    this.stream = null;
    this.roi = null;
    this.isMonitoring = false;
    this.frameRate = 10;

    // Baseline data (captured during calibration)
    this.baselineFrame = null;
    this.baselineEdges = null;
    this.baselineHistogram = null;

    // Motion tracking
    this.previousFrame = null;

    // Detection state
    this.debounceMs = 1000;
    this.lastWaterTime = null;
    this.waterDetected = false;
    this.waterConfidence = 0;
    this.distortionHistory = [];

    this.frameCount = 0;
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' }
      });
      this.videoEl.srcObject = this.stream;
      this.isMonitoring = true;

      this.videoEl.onloadedmetadata = () => {
        this.videoEl.play();
        this.canvasEl.width = this.videoEl.videoWidth;
        this.canvasEl.height = this.videoEl.videoHeight;
        this.monitorLoop();
      };

      return true;
    } catch (err) {
      console.warn('Camera not available:', err);
      return false;
    }
  }

  stop() {
    this.isMonitoring = false;
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
  }

  setROI(x, y, width, height) {
    this.roi = { x, y, width, height };
    console.log('ROI set:', this.roi);
  }

  calibrate() {
    if (!this.roi) {
      console.warn('ROI not set.');
      return false;
    }

    this.captureFrame();

    const imgData = this.ctx.getImageData(
      this.roi.x, this.roi.y, this.roi.width, this.roi.height
    );

    this.baselineFrame = new Uint8ClampedArray(imgData.data);
    this.baselineEdges = this._computeEdges(this.baselineFrame, this.roi.width, this.roi.height);
    this.baselineHistogram = this._computeHistogram(this.baselineFrame);
    this.previousFrame = new Uint8ClampedArray(imgData.data);

    this.waterDetected = false;
    this.lastWaterTime = null;
    this.waterConfidence = 0;
    this.distortionHistory = [];

    console.log('Calibrated: baseline frame captured');
    return true;
  }

  monitorLoop() {
    if (!this.isMonitoring) return;

    this.captureFrame();

    if (this.roi && this.baselineFrame) {
      this.detectWater();
    }

    setTimeout(() => this.monitorLoop(), 1000 / this.frameRate);
  }

  captureFrame() {
    if (!this.ctx || this.videoEl.readyState < this.videoEl.HAVE_ENOUGH_DATA) return;

    this.ctx.drawImage(this.videoEl, 0, 0, this.canvasEl.width, this.canvasEl.height);
    this.frameCount++;
  }

  detectWater() {
    const imgData = this.ctx.getImageData(
      this.roi.x, this.roi.y, this.roi.width, this.roi.height
    );
    const current = imgData.data;
    const baseline = this.baselineFrame;
    const w = this.roi.width;
    const h = this.roi.height;
    const totalPixels = w * h;

    // --- METRIC 1: Mean Absolute Difference (MAD) ---
    // Water refracts light, shifting pixel values vs baseline
    let totalDiff = 0;
    for (let i = 0; i < current.length; i += 4) {
      totalDiff += Math.abs(current[i] - baseline[i])
                 + Math.abs(current[i + 1] - baseline[i + 1])
                 + Math.abs(current[i + 2] - baseline[i + 2]);
    }
    const mad = totalDiff / (totalPixels * 3);
    const madScore = clamp((mad - 15) / 65, 0, 1);

    // --- METRIC 2: Edge Change ---
    // Water surface and glass create new edges not in baseline
    const currentEdges = this._computeEdges(current, w, h);
    let edgeDiff = 0;
    for (let i = 0; i < currentEdges.length; i++) {
      edgeDiff += Math.abs(currentEdges[i] - this.baselineEdges[i]);
    }
    const meanEdgeDiff = edgeDiff / currentEdges.length;
    const edgeScore = clamp((meanEdgeDiff - 5) / 35, 0, 1);

    // --- METRIC 3: Inter-frame Motion ---
    // Liquid sloshing creates higher frame-to-frame variance
    let motionScore = 0;
    if (this.previousFrame) {
      let frameDiff = 0;
      for (let i = 0; i < current.length; i += 4) {
        frameDiff += Math.abs(current[i] - this.previousFrame[i])
                   + Math.abs(current[i + 1] - this.previousFrame[i + 1])
                   + Math.abs(current[i + 2] - this.previousFrame[i + 2]);
      }
      const frameMad = frameDiff / (totalPixels * 3);
      motionScore = clamp((frameMad - 3) / 22, 0, 1);
    }

    // --- METRIC 4: Specular Highlights ---
    // Glass and water produce bright, low-saturation spots
    let newHighlights = 0;
    for (let i = 0; i < current.length; i += 4) {
      const maxCur = Math.max(current[i], current[i + 1], current[i + 2]);
      const minCur = Math.min(current[i], current[i + 1], current[i + 2]);
      const satCur = maxCur > 0 ? (maxCur - minCur) / maxCur : 0;

      const maxBase = Math.max(baseline[i], baseline[i + 1], baseline[i + 2]);

      if (maxCur > 200 && satCur < 0.2 && maxBase < 180) {
        newHighlights++;
      }
    }
    const highlightRatio = newHighlights / totalPixels;
    const highlightScore = clamp((highlightRatio - 0.005) / 0.045, 0, 1);

    // --- METRIC 5: Histogram Divergence ---
    // Water shifts the brightness distribution
    const currentHist = this._computeHistogram(current);
    let histDiff = 0;
    for (let i = 0; i < 256; i++) {
      histDiff += Math.abs(currentHist[i] - this.baselineHistogram[i]);
    }
    const histScore = clamp((histDiff - 0.1) / 0.5, 0, 1);

    // --- COMBINED CONFIDENCE ---
    const confidence = madScore * 0.30
                     + edgeScore * 0.25
                     + motionScore * 0.15
                     + highlightScore * 0.15
                     + histScore * 0.15;

    this.waterConfidence = confidence;

    // Rolling history
    this.distortionHistory.push(confidence);
    if (this.distortionHistory.length > 30) this.distortionHistory.shift();

    // Debounce
    const THRESHOLD = 0.25;
    if (confidence > THRESHOLD) {
      if (!this.lastWaterTime) this.lastWaterTime = Date.now();
      if (Date.now() - this.lastWaterTime > this.debounceMs) {
        this.waterDetected = true;
      }
    } else {
      this.lastWaterTime = null;
      this.waterDetected = false;
    }

    // Store for next frame's motion detection
    this.previousFrame = new Uint8ClampedArray(current);
  }

  _computeEdges(data, w, h) {
    const gray = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const j = i * 4;
      gray[i] = data[j] * 0.299 + data[j + 1] * 0.587 + data[j + 2] * 0.114;
    }

    const edges = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const gx = gray[idx + 1] - gray[idx - 1];
        const gy = gray[idx + w] - gray[idx - w];
        edges[idx] = Math.sqrt(gx * gx + gy * gy);
      }
    }
    return edges;
  }

  _computeHistogram(data) {
    const hist = new Array(256).fill(0);
    const count = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      const brightness = Math.round(
        data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
      );
      hist[brightness]++;
    }
    for (let i = 0; i < 256; i++) hist[i] /= count;
    return hist;
  }

  getState() {
    if (!this.baselineFrame) {
      return { state: 'UNCALIBRATED', label: 'Not calibrated', waterConfidence: 0 };
    }

    if (this.waterDetected) {
      return {
        state: 'WATER',
        label: 'Water detected (' + (this.waterConfidence * 100).toFixed(0) + '%)',
        waterConfidence: this.waterConfidence
      };
    }

    return {
      state: 'CLEAR',
      label: 'Clear',
      waterConfidence: this.waterConfidence
    };
  }
}

let cameraDetector = null;

function initCamera(videoId, canvasId) {
  cameraDetector = new CameraDetector(videoId, canvasId);
  return cameraDetector;
}

function getCamera() {
  return cameraDetector;
}
