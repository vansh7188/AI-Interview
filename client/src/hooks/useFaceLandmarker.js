import { useState, useEffect } from "react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

// Global cache for the fileset resolver to avoid re-fetching WASM assets on subsequent mounts
let cachedFilesetResolver = null;

/**
 * Custom React hook to initialize and manage the lifecycle of the MediaPipe Face Landmarker.
 * Ensures clean setup and teardown of WebGL/WASM resources.
 */
export function useFaceLandmarker() {
  const [landmarker, setLandmarker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    let localLandmarker = null;

    async function init() {
      try {
        setLoading(true);
        setError(null);

        // Load the FilesetResolver only once to save network overhead
        if (!cachedFilesetResolver) {
          cachedFilesetResolver = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.0/wasm"
          );
        }

        // Create the FaceLandmarker instance optimized for video frames
        const instance = await FaceLandmarker.createFromOptions(
          cachedFilesetResolver,
          {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
              delegate: "GPU", // Utilize hardware acceleration
            },
            runningMode: "VIDEO", // Optimized for live webcam streams
            numFaces: 1, // Detect up to one face
          }
        );

        if (active) {
          localLandmarker = instance;
          setLandmarker(instance);
          setLoading(false);
        } else {
          // If component unmounted while loading, release resources immediately
          await instance.close();
        }
      } catch (err) {
        console.error("Error initializing Face Landmarker:", err);
        if (active) {
          setError(err);
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      active = false;
      if (localLandmarker) {
        localLandmarker.close();
      }
    };
  }, []);

  return { landmarker, loading, error };
}
