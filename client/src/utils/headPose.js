/**
 * Head Pose Estimation Utility
 * Computes Yaw, Pitch, and Roll (in degrees) from 3D MediaPipe face landmarker points.
 */

// Anatomical & ergonomic thresholds based on typical human neck range of motion
// and standard user-to-screen communication alignment
export const YAW_THRESHOLD_DEGREES = 15;   // Limit for looking left or right
export const PITCH_THRESHOLD_DEGREES = 12; // Limit for looking up or down

/**
 * Estimates yaw, pitch, and roll in degrees from MediaPipe 3D landmarks.
 * @param {Array} landmarks - Array of 3D landmarks from MediaPipe FaceLandmarker
 * @returns {Object} { yaw, pitch, roll } in degrees
 */
export function estimateHeadPose(landmarks) {
  if (!landmarks || landmarks.length === 0) {
    return { yaw: 0, pitch: 0, roll: 0 };
  }

  // Key landmark indices:
  // 4: Nose Tip
  // 33: Left Eye Outer Corner (user's left)
  // 263: Right Eye Outer Corner (user's right)
  // 152: Chin
  // 10: Forehead Center
  const nose = landmarks[4];
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];
  const chin = landmarks[152];
  const forehead = landmarks[10];

  if (!nose || !leftEye || !rightEye || !chin || !forehead) {
    return { yaw: 0, pitch: 0, roll: 0 };
  }

  // 1. Construct the Local Coordinate Frame (Orthonormal Basis vectors)
  // Local X-axis (vx): horizontal vector pointing from left eye outer corner to right eye outer corner
  const vx = [
    rightEye.x - leftEye.x,
    rightEye.y - leftEye.y,
    rightEye.z - leftEye.z
  ];

  // Local Y-axis approximation (vy): vertical vector pointing from chin to forehead
  const vy = [
    forehead.x - chin.x,
    forehead.y - chin.y,
    forehead.z - chin.z
  ];

  // Normalize horizontal vector to get the unit X-axis vector (ux)
  const magX = Math.sqrt(vx[0] * vx[0] + vx[1] * vx[1] + vx[2] * vx[2]);
  if (magX === 0) return { yaw: 0, pitch: 0, roll: 0 };
  const ux = [vx[0] / magX, vx[1] / magX, vx[2] / magX];

  // Compute unit Z-axis vector (uz, pointing forward from face) as the cross product of X and Y: ux x vy
  const vz = [
    ux[1] * vy[2] - ux[2] * vy[1],
    ux[2] * vy[0] - ux[0] * vy[2],
    ux[0] * vy[1] - ux[1] * vy[0]
  ];
  const magZ = Math.sqrt(vz[0] * vz[0] + vz[1] * vz[1] + vz[2] * vz[2]);
  if (magZ === 0) return { yaw: 0, pitch: 0, roll: 0 };
  const uz = [vz[0] / magZ, vz[1] / magZ, vz[2] / magZ];

  // Re-orthogonalize the Y-axis vector (uy) to ensure complete orthonormality: uy = uz x ux
  const uy = [
    uz[1] * ux[2] - uz[2] * ux[1],
    uz[2] * ux[0] - uz[0] * ux[2],
    uz[0] * ux[1] - uz[1] * ux[0]
  ];

  // 2. Extract Euler angles (Yaw, Pitch, Roll) in radians relative to the camera
  // Roll: Angle of rotation about the forward Z-axis (tilted head)
  const rollRad = Math.atan2(ux[1], ux[0]);

  // Yaw: Angle of rotation about the vertical Y-axis (looking left or right)
  // MediaPipe Z increases towards the camera, so we use negative Z as the forward look direction
  const yawRad = Math.atan2(uz[0], -uz[2]);

  // Pitch: Angle of rotation about the horizontal X-axis (looking up or down)
  const pitchRad = Math.atan2(-uz[1], -uz[2]);

  // Convert to degrees and return
  return {
    yaw: yawRad * (180 / Math.PI),
    pitch: pitchRad * (180 / Math.PI),
    roll: rollRad * (180 / Math.PI)
  };
}

/**
 * Applies exponential smoothing (low-pass filter) to the estimated angles.
 * Formula: S_t = alpha * X_t + (1 - alpha) * S_{t-1}
 * @param {Object} current - Raw { yaw, pitch, roll } values
 * @param {Object} previous - Previously smoothed { yaw, pitch, roll } values
 * @param {number} alpha - Smoothing factor (between 0.0 for heavy smoothing and 1.0 for no smoothing)
 * @returns {Object} Smoothed { yaw, pitch, roll } values
 */
export function smoothHeadPose(current, previous, alpha = 0.15) {
  if (!previous) return current;
  return {
    yaw: alpha * current.yaw + (1 - alpha) * previous.yaw,
    pitch: alpha * current.pitch + (1 - alpha) * previous.pitch,
    roll: alpha * current.roll + (1 - alpha) * previous.roll
  };
}

/**
 * Classifies head pose into a user-friendly orientation state.
 * @param {number} yaw - Yaw angle in degrees
 * @param {number} pitch - Pitch angle in degrees
 * @returns {string} One of: "Looking Left", "Looking Right", "Looking Up", "Looking Down", "Looking Forward"
 */
export function classifyHeadPose(yaw, pitch) {
  if (yaw > YAW_THRESHOLD_DEGREES) {
    return "Looking Left";
  }
  if (yaw < -YAW_THRESHOLD_DEGREES) {
    return "Looking Right";
  }
  if (pitch > PITCH_THRESHOLD_DEGREES) {
    return "Looking Up";
  }
  if (pitch < -PITCH_THRESHOLD_DEGREES) {
    return "Looking Down";
  }
  return "Looking Forward";
}
