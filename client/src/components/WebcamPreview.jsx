import React, { useState, useRef } from "react";
import Webcam from "react-webcam";
import { FaVideoSlash } from "react-icons/fa";
import FaceTracker from "./FaceTracker";

/**
 * WebcamPreview - A reusable webcam component that handles loading,
 * permission approvals, permission denials, and camera errors.
 * 
 * @param {Function} onPermissionChange - Callback invoked with true (allowed) or false (denied/error)
 * @param {string} className - Optional Tailwind classes to style the outer container
 */
function WebcamPreview({ interviewId, onPermissionChange, className = "" }) {
  const [status, setStatus] = useState("loading"); // "loading" | "granted" | "denied" | "error"
  const webcamRef = useRef(null);

  const handleUserMedia = () => {
    setStatus("granted");
    if (onPermissionChange) {
      onPermissionChange(true);
    }
  };

  const handleUserMediaError = (error) => {
    console.error("Webcam media error:", error);
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      setStatus("denied");
    } else {
      setStatus("error");
    }
    if (onPermissionChange) {
      onPermissionChange(false);
    }
  };

  // Video resolution and constraints optimized for web use (4:3 or 16:9)
  const videoConstraints = {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: "user",
  };

  return (
    <div className={`relative w-full aspect-video bg-gray-900 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center text-white ${className}`}>
      
      {/* Loading Overlay */}
      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-10 p-4 text-center">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-sm font-medium text-gray-300">Requesting camera access...</p>
        </div>
      )}

      {/* Permission Denied Overlay */}
      {status === "denied" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 z-10 p-5 text-center">
          <FaVideoSlash className="text-3xl text-rose-500 mb-2" />
          <p className="text-sm font-semibold text-white">Camera Access Denied</p>
          <p className="text-xs text-gray-400 mt-1 max-w-[260px] leading-relaxed">
            Please allow camera permissions in your browser settings and refresh if you want a video preview.
          </p>
        </div>
      )}

      {/* Hardware / Availability Error Overlay */}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 z-10 p-5 text-center">
          <FaVideoSlash className="text-3xl text-amber-500 mb-2" />
          <p className="text-sm font-semibold text-white">Camera Unavailable</p>
          <p className="text-xs text-gray-400 mt-1 max-w-[260px] leading-relaxed">
            No camera was detected, or it is currently being used by another application.
          </p>
        </div>
      )}

      {/* Main Webcam Video Stream */}
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        mirrored={true}
        onUserMedia={handleUserMedia}
        onUserMediaError={handleUserMediaError}
        className="w-full h-full object-cover rounded-2xl"
        videoConstraints={videoConstraints}
      />

      {/* Face tracking overlay */}
      {status === "granted" && (
        <FaceTracker webcamRef={webcamRef} interviewId={interviewId} />
      )}

      {/* Active Stream Indicator */}
      {status === "granted" && (
        <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg flex items-center gap-2 text-xs font-semibold z-10 border border-white/10">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Live Preview
        </div>
      )}
    </div>
  );
}

export default WebcamPreview;
