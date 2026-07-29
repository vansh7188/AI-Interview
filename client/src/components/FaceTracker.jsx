import React, { useEffect, useRef, useState } from "react";
import { useFaceLandmarker } from "../hooks/useFaceLandmarker";
import { DrawingUtils, FaceLandmarker } from "@mediapipe/tasks-vision";
import { FaUserCheck, FaUserSlash } from "react-icons/fa";
import { estimateHeadPose, smoothHeadPose, classifyHeadPose } from "../utils/headPose";
import { estimateEyeContact, EyeContactTracker } from "../utils/eyeContactAnalyzer";
import { getEyeAspectRatio, BlinkDetector } from "../utils/blinkDetector";

/**
 * FaceTracker - A reusable component that performs real-time face landmark tracking
 * using Google MediaPipe Face Landmarker. Renders a canvas overlay with a stylized mesh,
 * calculates real-time head pose estimation (yaw, pitch, roll), displays a head pose HUD,
 * tracks eye contact metrics, and overlays a real-time Eye Contact & Blink Rate telemetry card.
 * 
 * @param {React.RefObject} webcamRef - Reference to the react-webcam component.
 * @param {string} interviewId - Unique ID of the current interview session for saving data.
 */
export default function FaceTracker({ webcamRef, interviewId }) {
  const { landmarker, loading, error } = useFaceLandmarker();
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  
  // Performance and frame rate control refs
  const lastVideoTimeRef = useRef(-1);
  const lastProcessedTimeRef = useRef(0);
  const lastFaceDetectedTimeRef = useRef(Date.now());
  
  // Real-time head pose estimation states
  const [pose, setPose] = useState({ yaw: 0, pitch: 0, roll: 0 });
  const [poseStatus, setPoseStatus] = useState("Looking Forward");
  const smoothedPoseRef = useRef({ yaw: 0, pitch: 0, roll: 0 });

  // Real-time eye contact tracking ref & state
  const eyeTrackerRef = useRef(new EyeContactTracker());
  const [eyeMetrics, setEyeMetrics] = useState({
    percentage: 100,
    status: "Scanning Face...",
    timeLookingAway: 0,
    quality: "Excellent"
  });

  // Real-time blink detector ref & state
  const blinkDetectorRef = useRef(new BlinkDetector());
  const [blinkMetrics, setBlinkMetrics] = useState({
    blinkCount: 0,
    blinkRate: 15,
    status: "Normal"
  });

  // States: "searching" (startup / grace period), "detected" (green), "missing" (red warning after 2s)
  const [faceStatus, setFaceStatus] = useState("searching");
  const faceMissingDurationRef = useRef(0);

  useEffect(() => {
    if (interviewId) {
      localStorage.setItem('face_missing_' + interviewId, '0');
    }
  }, [interviewId]);

  useEffect(() => {
    if (!landmarker) return;

    const detectFrame = () => {
      const webcam = webcamRef.current;
      const canvas = canvasRef.current;

      if (webcam && webcam.video && canvas) {
        const video = webcam.video;

        // Make sure video is playing and metadata is fully loaded
        if (video.readyState >= 2) {
          // Adjust canvas internal dimensions to match the source video size
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }

          // Cap processing at approximately 25 FPS (~40ms interval) to optimize client-side performance
          const now = performance.now();
          if (now - lastProcessedTimeRef.current >= 40) {
            const dt = lastProcessedTimeRef.current > 0 ? (now - lastProcessedTimeRef.current) / 1000 : 0.04;
            lastProcessedTimeRef.current = now;

            // Process the video frame only when a new frame is rendered
            if (video.currentTime !== lastVideoTimeRef.current) {
              lastVideoTimeRef.current = video.currentTime;

              const timestamp = performance.now();
              const results = landmarker.detectForVideo(video, timestamp);
              const canvasCtx = canvas.getContext("2d");
              
              // Clear previous frames
              canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

              const drawingUtils = new DrawingUtils(canvasCtx);

              if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                lastFaceDetectedTimeRef.current = Date.now();
                setFaceStatus("detected");

                const firstFace = results.faceLandmarks[0];

                // 1. Calculate and smooth head pose using our mathematical utility
                const rawPose = estimateHeadPose(firstFace);
                const smoothed = smoothHeadPose(rawPose, smoothedPoseRef.current, 0.15); // Alpha = 0.15 for smooth transitions
                smoothedPoseRef.current = smoothed;
                setPose(smoothed);
                setPoseStatus(classifyHeadPose(smoothed.yaw, smoothed.pitch));

                // 2. Estimate and track eye contact
                const gaze = estimateEyeContact(firstFace);
                const isLookingSmoothed = eyeTrackerRef.current.smoothGaze(gaze.isLookingAtCamera);
                eyeTrackerRef.current.update(isLookingSmoothed, timestamp);
                
                const metrics = eyeTrackerRef.current.getMetrics();
                setEyeMetrics({
                  percentage: metrics.percentage,
                  status: gaze.status,
                  timeLookingAway: metrics.timeLookingAway,
                  quality: metrics.quality
                });

                // 3. Detect blinks using EAR algorithm
                const ear = getEyeAspectRatio(firstFace);
                blinkDetectorRef.current.update(ear, timestamp);
                
                const bMetrics = blinkDetectorRef.current.getMetrics();
                setBlinkMetrics({
                  blinkCount: bMetrics.blinkCount,
                  blinkRate: bMetrics.blinkRate,
                  status: bMetrics.status
                });

                // Persist metrics client-side in real time
                if (interviewId) {
                  localStorage.setItem('eye_contact_' + interviewId, JSON.stringify(metrics));
                  localStorage.setItem('blink_' + interviewId, JSON.stringify(bMetrics));
                }

                // 4. Draw stylized cyberpunk face mesh overlays
                for (const landmarks of results.faceLandmarks) {
                  // Subtle, low-opacity full face mesh tesselation
                  drawingUtils.drawConnectors(
                    landmarks,
                    FaceLandmarker.FACE_LANDMARKS_TESSELATION,
                    { color: "rgba(16, 185, 129, 0.08)", lineWidth: 0.8 }
                  );

                  // High-tech prominent outlines for left and right eyes (Cyan/Teal)
                  drawingUtils.drawConnectors(
                    landmarks,
                    FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE,
                    { color: "rgba(6, 182, 212, 0.75)", lineWidth: 1.2 }
                  );
                  drawingUtils.drawConnectors(
                    landmarks,
                    FaceLandmarker.FACE_LANDMARKS_LEFT_EYE,
                    { color: "rgba(6, 182, 212, 0.75)", lineWidth: 1.2 }
                  );

                  // Eyebrows (Cyan/Teal with lower opacity)
                  drawingUtils.drawConnectors(
                    landmarks,
                    FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW,
                    { color: "rgba(6, 182, 212, 0.5)", lineWidth: 1.2 }
                  );
                  drawingUtils.drawConnectors(
                    landmarks,
                    FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW,
                    { color: "rgba(6, 182, 212, 0.5)", lineWidth: 1.2 }
                  );

                  // Lips (Bold Emerald Green)
                  drawingUtils.drawConnectors(
                    landmarks,
                    FaceLandmarker.FACE_LANDMARKS_LIPS,
                    { color: "rgba(16, 185, 129, 0.8)", lineWidth: 1.5 }
                  );

                  // Outer face outline/contours (Medium opacity Emerald Green)
                  drawingUtils.drawConnectors(
                    landmarks,
                    FaceLandmarker.FACE_LANDMARKS_CONTOURS,
                    { color: "rgba(16, 185, 129, 0.35)", lineWidth: 1.0 }
                  );
                }
              } else {
                // No face detected in this frame. Update trackers as looking away / eyes neutral
                const isLookingSmoothed = eyeTrackerRef.current.smoothGaze(false);
                eyeTrackerRef.current.update(isLookingSmoothed, timestamp);
                
                // Feed a neutral open EAR value to prevent false blinks while out of frame
                blinkDetectorRef.current.update(0.30, timestamp);
                
                const metrics = eyeTrackerRef.current.getMetrics();
                const bMetrics = blinkDetectorRef.current.getMetrics();

                setEyeMetrics(prev => ({
                  ...prev,
                  percentage: metrics.percentage,
                  status: "No Face Detected",
                  timeLookingAway: metrics.timeLookingAway,
                  quality: metrics.quality
                }));

                setBlinkMetrics({
                  blinkCount: bMetrics.blinkCount,
                  blinkRate: bMetrics.blinkRate,
                  status: bMetrics.status
                });

                if (interviewId) {
                  localStorage.setItem('eye_contact_' + interviewId, JSON.stringify(metrics));
                  localStorage.setItem('blink_' + interviewId, JSON.stringify(bMetrics));
                  
                  // Increment face missing duration using frame processing delta
                  if (dt > 0 && dt < 2.0) {
                    faceMissingDurationRef.current += dt;
                    localStorage.setItem('face_missing_' + interviewId, Math.round(faceMissingDurationRef.current).toString());
                  }
                }

                // Check if the 2-second grace period has elapsed for the warning
                const elapsedSinceLastFace = Date.now() - lastFaceDetectedTimeRef.current;
                if (elapsedSinceLastFace > 2000) {
                  setFaceStatus("missing");
                  
                  // Reset head pose state on lost tracking
                  const clearedPose = { yaw: 0, pitch: 0, roll: 0 };
                  smoothedPoseRef.current = clearedPose;
                  setPose(clearedPose);
                  setPoseStatus("Looking Forward");
                }
              }
            }
          }
        }
      }

      requestRef.current = requestAnimationFrame(detectFrame);
    };

    requestRef.current = requestAnimationFrame(detectFrame);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [landmarker, webcamRef, interviewId]);

  // If there's an error loading the model
  if (error) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/75 backdrop-blur-md z-20 rounded-2xl border border-rose-500/20 p-5 text-center">
        <FaUserSlash className="text-3xl text-rose-500 mb-2 animate-bounce" />
        <p className="text-sm font-semibold text-white">Face Tracking Offline</p>
        <p className="text-xs text-gray-400 mt-1 max-w-[260px] leading-relaxed">
          Failed to load the MediaPipe model assets. Please check your internet connection and refresh.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Canvas Overlay for Landmark Drawing */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none rounded-2xl"
        style={{ transform: "scaleX(-1)" }}
      />

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/70 backdrop-blur-md z-20 rounded-2xl">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-sm font-medium text-gray-300">Initializing face tracking...</p>
        </div>
      )}

      {/* Real-time Status Indicators (Top Right) */}
      {!loading && (
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-20">
          {faceStatus === "detected" && (
            <div className="bg-emerald-500/90 text-white text-xs px-3 py-1.5 rounded-full shadow-md backdrop-blur-md flex items-center gap-1.5 border border-emerald-400/20 font-semibold transition-all duration-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <FaUserCheck className="text-sm text-emerald-100" />
              Face Detected
            </div>
          )}

          {faceStatus === "missing" && (
            <div className="bg-rose-600/95 text-white text-xs px-3 py-1.5 rounded-full shadow-md backdrop-blur-md flex items-center gap-1.5 border border-rose-500/25 font-semibold transition-all duration-300 animate-pulse">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <FaUserSlash className="text-sm text-rose-100" />
              No Face Detected
            </div>
          )}

          {faceStatus === "searching" && (
            <div className="bg-cyan-600/90 text-white text-xs px-3 py-1.5 rounded-full shadow-md backdrop-blur-md flex items-center gap-1.5 border border-cyan-500/20 font-semibold transition-all duration-300">
              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Scanning Face...
            </div>
          )}
        </div>
      )}

      {/* Real-time Telemetry Overlay Card (Top Left) */}
      {!loading && !error && faceStatus === "detected" && (
        <div className="absolute top-3 left-3 w-44 bg-black/70 backdrop-blur-md px-3.5 py-3 rounded-xl border border-white/10 text-white z-20 flex flex-col gap-2.5 shadow-lg select-none text-[11px] transition-all duration-300">
          
          {/* Section 1: Gaze & Eye Contact */}
          <div className="flex flex-col gap-1.5 text-left">
            <div className="flex items-center gap-1.5 text-[9px] text-gray-300 font-bold uppercase tracking-wider">
              <span>👀</span>
              <span>Eye Contact</span>
            </div>
            <div className="flex items-baseline gap-0.5">
              <span className="text-2xl font-extrabold text-emerald-400 font-mono">{eyeMetrics.percentage}%</span>
            </div>
            <div className="flex flex-col gap-1 text-[10px]">
              <div className="flex justify-between items-center gap-1">
                <span className="text-gray-400">Status:</span>
                <span className={`font-bold truncate text-right max-w-[100px] ${
                  eyeMetrics.status === "Looking at Camera" ? "text-emerald-400" : "text-amber-400"
                }`}>{eyeMetrics.status}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Away:</span>
                <span className="font-bold text-rose-400 font-mono">{eyeMetrics.timeLookingAway}s</span>
              </div>
              <div className="flex justify-between items-center mt-0.5">
                <span className="text-gray-400">Quality:</span>
                <span className={`font-bold px-1.5 py-0.2 rounded text-[9px] ${
                  eyeMetrics.quality === "Excellent" ? "bg-emerald-500/25 text-emerald-300" :
                  eyeMetrics.quality === "Good" ? "bg-cyan-500/25 text-cyan-300" :
                  eyeMetrics.quality === "Fair" ? "bg-amber-500/25 text-amber-300" :
                  "bg-rose-500/25 text-rose-300"
                }`}>{eyeMetrics.quality}</span>
              </div>
            </div>
          </div>

          <div className="h-px bg-white/10"></div>

          {/* Section 2: Blink Tracker */}
          <div className="flex flex-col gap-1.5 text-left">
            <div className="flex items-center gap-1.5 text-[9px] text-gray-300 font-bold uppercase tracking-wider">
              <span>👁️</span>
              <span>Blink Tracker</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="flex flex-col">
                <span className="text-gray-400 text-[9px]">Count</span>
                <span className="text-base font-extrabold text-cyan-400 font-mono mt-0.5">{blinkMetrics.blinkCount}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-gray-400 text-[9px]">Rate</span>
                <span className="text-xs font-bold text-cyan-300 font-mono mt-1">{blinkMetrics.blinkRate}/min</span>
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] mt-0.5">
              <span className="text-gray-400">Status:</span>
              <span className={`font-bold px-1.5 py-0.2 rounded text-[9px] ${
                blinkMetrics.status === "Normal" ? "bg-emerald-500/25 text-emerald-300" :
                "bg-amber-500/25 text-amber-300"
              }`}>{blinkMetrics.status}</span>
            </div>
          </div>

        </div>
      )}

      {/* Real-time Head Pose estimation HUD (Bottom) */}
      {!loading && !error && faceStatus === "detected" && (
        <div className="absolute bottom-3 right-3 left-3 bg-black/70 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-white/10 text-white z-20 flex justify-between items-center shadow-lg transition-all duration-300">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Orientation</span>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span className={`w-2 h-2 rounded-full ${
                poseStatus === "Looking Forward" ? "bg-emerald-500" : "bg-amber-500"
              } animate-pulse`}></span>
              <span>{poseStatus}</span>
            </div>
          </div>
          <div className="flex gap-4 font-semibold text-[10px]">
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-gray-400 font-bold">YAW</span>
              <span className="font-mono text-xs font-bold text-cyan-400">{pose.yaw.toFixed(1)}°</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-gray-400 font-bold">PITCH</span>
              <span className="font-mono text-xs font-bold text-emerald-400">{pose.pitch.toFixed(1)}°</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-gray-400 font-bold">ROLL</span>
              <span className="font-mono text-xs font-bold text-amber-400">{pose.roll.toFixed(1)}°</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
