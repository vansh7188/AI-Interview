import { estimateHeadPose } from "./headPose";
import { EYE_CONFIG } from "./constants";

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
  const leftOuter = landmarks[33];
  const leftInner = landmarks[133];
  const leftIris = landmarks[468];

  const rightOuter = landmarks[263];
  const rightInner = landmarks[362];
  const rightIris = landmarks[473];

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

  // 3. Compute relative horizontal ratios
  const widthL = leftInner.x - leftOuter.x;
  const hRatioL = widthL !== 0 ? (leftIris.x - leftOuter.x) / widthL : 0.5;

  const widthR = rightOuter.x - rightInner.x;
  const hRatioR = widthR !== 0 ? (rightIris.x - rightInner.x) / widthR : 0.5;

  const hRatio = (hRatioL + hRatioR) / 2;

  // 4. Compute relative vertical ratios
  const heightL = leftBottom.y - leftTop.y;
  const vRatioL = heightL !== 0 ? (leftIris.y - leftTop.y) / heightL : 0.5;

  const heightR = rightBottom.y - rightTop.y;
  const vRatioR = heightR !== 0 ? (rightIris.y - rightTop.y) / heightR : 0.5;

  const vRatio = (vRatioL + vRatioR) / 2;

  // 5. Combined classification logic from configuration parameters
  const isHeadLookingForward = Math.abs(pose.yaw) <= EYE_CONFIG.YAW_THRESHOLD && 
                               Math.abs(pose.pitch) <= EYE_CONFIG.PITCH_THRESHOLD;
                               
  const isEyeGazeCentered = hRatio >= EYE_CONFIG.HORIZ_GAZE_MIN && 
                            hRatio <= EYE_CONFIG.HORIZ_GAZE_MAX && 
                            vRatio >= EYE_CONFIG.VERT_GAZE_MIN && 
                            vRatio <= EYE_CONFIG.VERT_GAZE_MAX;

  const isLookingAtCamera = isHeadLookingForward && isEyeGazeCentered;

  let status = "Looking at Camera";
  if (!isLookingAtCamera) {
    const effectiveYaw = Math.abs(pose.yaw) > EYE_CONFIG.YAW_THRESHOLD ? pose.yaw : (hRatio - 0.5) * 100;
    const effectivePitch = Math.abs(pose.pitch) > EYE_CONFIG.PITCH_THRESHOLD ? pose.pitch : -(vRatio - 0.5) * 100;

    if (effectiveYaw > EYE_CONFIG.YAW_THRESHOLD) {
      status = "Looking Left";
    } else if (effectiveYaw < -EYE_CONFIG.YAW_THRESHOLD) {
      status = "Looking Right";
    } else if (effectivePitch > EYE_CONFIG.PITCH_THRESHOLD) {
      status = "Looking Up";
    } else if (effectivePitch < -EYE_CONFIG.PITCH_THRESHOLD) {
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
    this.historySize = EYE_CONFIG.SMOOTHING_WINDOW;
  }

  /**
   * Smooths the raw eye contact prediction using majority voting over last N frames.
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

    const dt = (timestampMs - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestampMs;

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
