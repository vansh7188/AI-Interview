export const EAR_CLOSED_THRESHOLD = 0.20;
export const EAR_OPEN_THRESHOLD = 0.24;

/**
 * Calculates Euclidean distance between two 3D landmarks.
 */
function distance(p1, p2) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  const dz = p1.z - p2.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Calculates the averaged Eye Aspect Ratio (EAR) for both eyes.
 * @param {Array} landmarks - MediaPipe Face Mesh landmarks (requires 468 points)
 * @returns {number} Average Eye Aspect Ratio
 */
export function getEyeAspectRatio(landmarks) {
  if (!landmarks || landmarks.length < 468) return 0.3;

  // Right Eye (user's right, left of camera view)
  const r33 = landmarks[33];   // outer corner
  const r133 = landmarks[133]; // inner corner
  const r159 = landmarks[159]; // upper vertical pair 1
  const r145 = landmarks[145]; // lower vertical pair 1
  const r158 = landmarks[158]; // upper vertical pair 2
  const r153 = landmarks[153]; // lower vertical pair 2

  const earRight = (distance(r159, r145) + distance(r158, r153)) / (2.0 * distance(r33, r133));

  // Left Eye (user's left, right of camera view)
  const l263 = landmarks[263]; // outer corner
  const l362 = landmarks[362]; // inner corner
  const l386 = landmarks[386]; // upper vertical pair 1
  const l374 = landmarks[374]; // lower vertical pair 1
  const l385 = landmarks[385]; // upper vertical pair 2
  const l380 = landmarks[380]; // lower vertical pair 2

  const earLeft = (distance(l386, l374) + distance(l385, l380)) / (2.0 * distance(l263, l362));

  return (earRight + earLeft) / 2.0;
}

/**
 * BlinkDetector class to track blinks and compute blink rates over time.
 */
export class BlinkDetector {
  constructor() {
    this.blinkCount = 0;
    this.eyesClosed = false;
    this.totalDuration = 0;
    this.lastTimestamp = null;
  }

  /**
   * Tracks and detects blinks based on eye aspect ratio (EAR).
   * @param {number} ear - Current averaged Eye Aspect Ratio
   * @param {number} timestampMs - Frame timestamp (performance.now())
   * @returns {boolean} True if a blink just occurred on this frame
   */
  update(ear, timestampMs) {
    if (!this.lastTimestamp) {
      this.lastTimestamp = timestampMs;
      return false;
    }

    const dt = (timestampMs - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestampMs;

    // Reject outliers (e.g. backgrounded browser tabs)
    if (dt > 0 && dt < 2.0) {
      this.totalDuration += dt;
    }

    let blinkDetected = false;

    // State machine for blink detection with hysteresis thresholds
    if (!this.eyesClosed && ear < EAR_CLOSED_THRESHOLD) {
      this.eyesClosed = true;
    } else if (this.eyesClosed && ear > EAR_OPEN_THRESHOLD) {
      this.eyesClosed = false;
      this.blinkCount++;
      blinkDetected = true;
    }

    return blinkDetected;
  }

  /**
   * Calculates blinks per minute (BPM).
   * Defaults to 15 (normal average) during the initial 10-second warmup period.
   * @returns {number} Blinks per minute
   */
  getBlinksPerMinute() {
    if (this.totalDuration < 10) return 15;
    return Math.round((this.blinkCount / this.totalDuration) * 60);
  }

  /**
   * Classifies blink rate health status.
   * Defaults to "Normal" during the first 20 seconds to establish a stable sample size.
   * @returns {string} One of: "Normal", "Excessive blinking", "Low blinking"
   */
  getBlinkStatus() {
    if (this.totalDuration < 20) return "Normal";
    const bpm = this.getBlinksPerMinute();
    if (bpm > 20) return "Excessive blinking";
    if (bpm < 10) return "Low blinking";
    return "Normal";
  }

  /**
   * Retrieves final aggregated statistics.
   * @returns {Object} Cumulative statistics
   */
  getMetrics() {
    return {
      blinkCount: this.blinkCount,
      blinkRate: this.getBlinksPerMinute(),
      status: this.getBlinkStatus(),
      totalDuration: Math.round(this.totalDuration)
    };
  }
}
