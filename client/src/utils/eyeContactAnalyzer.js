import { estimateHeadPose } from "./headPose";

/**
 * Estimates eye contact from 3D face landmarks by analyzing head pose and eye/iris relative coordinates.
 * @param {Array} landmarks - MediaPipe Face Mesh landmarks (requires 478 points containing irises)
 * @returns {Object} { isLookingAtCamera, status, hRatio, vRatio }
 */
export function estimateEyeContact(landmarks) {
  if (!landmarks || landmarks.length < 478) {
    return {
      isLookingAtCamera: false,
      status: "No Face Detected",
      hRatio: 0.5,
      vRatio: 0.5
    };
  }

  // 1. Calculate head pose using the reusable utility
  const pose = estimateHeadPose(landmarks);

  // 2. Extract eye and iris landmarks
  // Left eye outer corner (33) and inner corner (133). Left iris center (468)
  const leftOuter = landmarks[33];
  const leftInner = landmarks[133];
  const leftIris = landmarks[468];

  // Right eye outer corner (263) and inner corner (362). Right iris center (473)
  const rightOuter = landmarks[263];
  const rightInner = landmarks[362];
  const rightIris = landmarks[473];

  // Eye heights (top/bottom) for vertical gaze tracking
  const leftTop = landmarks[159];
  const leftBottom = landmarks[145];
  const rightTop = landmarks[386];
  const rightBottom = landmarks[374];

  if (!leftOuter || !leftInner || !leftIris || !rightOuter || !rightInner || !rightIris || !leftTop || !leftBottom || !rightTop || !rightBottom) {
    return {
      isLookingAtCamera: false,
      status: "Scanning Face...",
      hRatio: 0.5,
      vRatio: 0.5
    };
  }

  // 3. Compute relative horizontal ratios (normalized between 0.0 and 1.0)
  // Left eye width & horizontal iris position
  const widthL = leftInner.x - leftOuter.x;
  const hRatioL = widthL !== 0 ? (leftIris.x - leftOuter.x) / widthL : 0.5;

  // Right eye width & horizontal iris position
  const widthR = rightOuter.x - rightInner.x;
  const hRatioR = widthR !== 0 ? (rightIris.x - rightInner.x) / widthR : 0.5;

  // Combined average horizontal gaze ratio (0.5 is perfectly centered)
  const hRatio = (hRatioL + hRatioR) / 2;

  // 4. Compute relative vertical ratios (normalized between 0.0 and 1.0)
  // Left eye height & vertical iris position
  const heightL = leftBottom.y - leftTop.y;
  const vRatioL = heightL !== 0 ? (leftIris.y - leftTop.y) / heightL : 0.5;

  // Right eye height & vertical iris position
  const heightR = rightBottom.y - rightTop.y;
  const vRatioR = heightR !== 0 ? (rightIris.y - rightTop.y) / heightR : 0.5;

  // Combined average vertical gaze ratio (0.5 is centered)
  const vRatio = (vRatioL + vRatioR) / 2;

  // 5. Combined classification logic:
  // - Head pose: Yaw within [-15, 15] degrees, Pitch within [-12, 12] degrees
  // - Iris relative position: Horizontal ratio [0.42, 0.58], Vertical ratio [0.38, 0.60] (0.5 is centered)
  const isHeadLookingForward = Math.abs(pose.yaw) <= 15 && Math.abs(pose.pitch) <= 12;
  const isEyeGazeCentered = hRatio >= 0.42 && hRatio <= 0.58 && vRatio >= 0.38 && vRatio <= 0.60;

  const isLookingAtCamera = isHeadLookingForward && isEyeGazeCentered;

  let status = "Looking at Camera";
  if (!isLookingAtCamera) {
    // If the head is rotated significantly, head orientation takes priority.
    // Otherwise, the gaze direction is determined by iris deviation.
    const effectiveYaw = Math.abs(pose.yaw) > 15 ? pose.yaw : (hRatio - 0.5) * 100;
    const effectivePitch = Math.abs(pose.pitch) > 12 ? pose.pitch : -(vRatio - 0.5) * 100; // negative since smaller ratio is looking up

    if (effectiveYaw > 15) {
      status = "Looking Left";
    } else if (effectiveYaw < -15) {
      status = "Looking Right";
    } else if (effectivePitch > 12) {
      status = "Looking Up";
    } else if (effectivePitch < -12) {
      status = "Looking Down";
    } else {
      status = "Looking Away";
    }
  }

  return {
    isLookingAtCamera,
    status,
    hRatio,
    vRatio
  };
}

/**
 * EyeContactTracker class to aggregate gaze statistics over time.
 */
export class EyeContactTracker {
  constructor() {
    this.totalDuration = 0;
    this.timeLookingAtCamera = 0;
    this.timeLookingAway = 0;
    this.longestDistraction = 0;
    
    this.currentDistractionTime = 0;
    this.lastTimestamp = null;
    
    this.history = [];
    this.historySize = 10; // ~400ms smoothing window
  }

  /**
   * Smooths the raw eye contact prediction using majority voting over last 10 frames.
   * @param {boolean} isLookingRaw - Raw eye contact detection
   * @returns {boolean} Smoothed eye contact prediction
   */
  smoothGaze(isLookingRaw) {
    this.history.push(isLookingRaw ? 1 : 0);
    if (this.history.length > this.historySize) {
      this.history.shift();
    }
    const sum = this.history.reduce((a, b) => a + b, 0);
    return sum / this.history.length >= 0.5;
  }

  /**
   * Updates cumulative tracking durations based on frame timestamp delta.
   * @param {boolean} isLookingAtCamera - Smoothed gaze prediction
   * @param {number} timestampMs - Current frame timestamp (performance.now())
   */
  update(isLookingAtCamera, timestampMs) {
    if (!this.lastTimestamp) {
      this.lastTimestamp = timestampMs;
      return;
    }

    const dt = (timestampMs - this.lastTimestamp) / 1000; // seconds
    this.lastTimestamp = timestampMs;

    // Reject outliers from background/suspended tabs
    if (dt <= 0 || dt > 2.0) return;

    this.totalDuration += dt;

    if (isLookingAtCamera) {
      this.timeLookingAtCamera += dt;
      if (this.currentDistractionTime > 0) {
        if (this.currentDistractionTime > this.longestDistraction) {
          this.longestDistraction = this.currentDistractionTime;
        }
        this.currentDistractionTime = 0;
      }
    } else {
      this.timeLookingAway += dt;
      this.currentDistractionTime += dt;
      if (this.currentDistractionTime > this.longestDistraction) {
        this.longestDistraction = this.currentDistractionTime;
      }
    }
  }

  /**
   * Retrieves final aggregated statistics.
   * @returns {Object} Cumulative statistics
   */
  getMetrics() {
    const percentage = this.totalDuration > 0
      ? Math.round((this.timeLookingAtCamera / this.totalDuration) * 100)
      : 100;

    let quality = "Needs Improvement";
    if (percentage >= 80) quality = "Excellent";
    else if (percentage >= 60) quality = "Good";
    else if (percentage >= 40) quality = "Fair";

    return {
      totalDuration: Math.round(this.totalDuration),
      timeLookingAtCamera: Math.round(this.timeLookingAtCamera),
      timeLookingAway: Math.round(this.timeLookingAway),
      longestDistraction: parseFloat(this.longestDistraction.toFixed(1)),
      percentage,
      quality
    };
  }
}
