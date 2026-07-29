import { VOICE_CONFIG } from "./constants";

// List of common filler words and phrases to monitor
export const FILLER_WORDS = [
  "um",
  "uh",
  "like",
  "basically",
  "actually",
  "you know",
  "kind of",
  "sort of"
];

/**
 * Counts filler words in a text and returns total count and breakdown.
 * @param {string} text - The transcript text to analyze
 * @returns {Object} { count: number, occurrences: Object }
 */
export function countFillerWords(text) {
  if (!text) return { count: 0, occurrences: {} };
  
  const cleanText = text.toLowerCase();
  let count = 0;
  const occurrences = {};

  FILLER_WORDS.forEach(filler => {
    // Escape special characters for regex safety
    const escapedFiller = filler.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedFiller}\\b`, 'g');
    const matches = cleanText.match(regex);
    
    if (matches) {
      count += matches.length;
      occurrences[filler] = matches.length;
    } else {
      occurrences[filler] = 0;
    }
  });

  return { count, occurrences };
}

/**
 * VoiceAnalyticsManager - Standalone analytics engine for voice and speech patterns.
 */
export class VoiceAnalyticsManager {
  constructor() {
    this.totalWords = 0;
    this.speakingTime = 0; // seconds (microphone volume active)
    this.silenceTime = 0;  // seconds (microphone volume inactive)
    this.longestPause = 0; // seconds
    this.numLongPauses = 0; // pauses > configurable threshold (default 2s)
    
    this.fillerCount = 0;
    this.fillerOccurrences = {};
    FILLER_WORDS.forEach(f => { this.fillerOccurrences[f] = 0; });

    this.isSpeaking = false;
    this.silenceDuration = 0;
    this.lastTime = null;

    this.answerLengths = []; // tracks word counts of individual submitted answers

    this.audioContext = null;
    this.analyser = null;
    this.stream = null;
    this.fallbackTimeout = null;
  }

  /**
   * Initializes the Web Audio API connection using the microphone stream.
   */
  initAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        console.warn("AudioContext not supported in this browser.");
        return;
      }

      this.audioContext = new AudioCtx();
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
          this.stream = stream;
          if (this.audioContext.state === "suspended") {
            this.audioContext.resume();
          }
          const source = this.audioContext.createMediaStreamSource(stream);
          this.analyser = this.audioContext.createAnalyser();
          this.analyser.fftSize = 512;
          source.connect(this.analyser);
        })
        .catch(err => {
          console.warn("Failed to capture microphone stream for voice analytics. Fallback active:", err);
        });
    } catch (e) {
      console.warn("Error setting up Web Audio API:", e);
    }
  }

  /**
   * Logs a submitted answer word count to calculate average answer length.
   * @param {string} answerText - The submitted answer text
   */
  submitAnswer(answerText) {
    if (!answerText) return;
    const words = answerText.trim().split(/\s+/).filter(w => w.length > 0);
    this.answerLengths.push(words.length);
  }

  /**
   * Calculates the average answer length in words.
   * @returns {number} Average answer length (words)
   */
  getAverageAnswerLength() {
    if (this.answerLengths.length === 0) {
      return this.totalWords; // active segment word count
    }
    const sum = this.answerLengths.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.answerLengths.length);
  }

  /**
   * Updates speaking, silence, and pause durations based on time delta.
   * Runs inside the live loop.
   * @param {number} nowMs - Current high-resolution timestamp (performance.now())
   */
  updateTime(nowMs) {
    if (!this.lastTime) {
      this.lastTime = nowMs;
      return;
    }

    const dt = (nowMs - this.lastTime) / 1000;
    this.lastTime = nowMs;

    if (dt <= 0 || dt > 3.0) return;

    // 1. If Web Audio Analyser is active, measure microphone amplitude RMS
    if (this.analyser) {
      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteTimeDomainData(dataArray);

      let sumSquare = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const normalizedVal = (dataArray[i] - 128) / 128.0;
        sumSquare += normalizedVal * normalizedVal;
      }
      const rms = Math.sqrt(sumSquare / dataArray.length);

      this.isSpeaking = rms > VOICE_CONFIG.SPEAK_THRESHOLD;
    }

    // 2. Accumulate voice metrics
    if (this.isSpeaking) {
      this.speakingTime += dt;
      
      if (this.silenceDuration > 0) {
        if (this.silenceDuration > VOICE_CONFIG.LONG_PAUSE_THRESHOLD) {
          this.numLongPauses++;
        }
        if (this.silenceDuration > this.longestPause) {
          this.longestPause = this.silenceDuration;
        }
        this.silenceDuration = 0;
      }
    } else {
      this.silenceTime += dt;
      this.silenceDuration += dt;

      if (this.silenceDuration > this.longestPause) {
        this.longestPause = this.silenceDuration;
      }
    }
  }

  /**
   * Processes the transcript text to update word count and filler words.
   * @param {string} text - Current transcript
   */
  updateTranscript(text) {
    if (!text) return;
    
    const words = text.trim().split(/\s+/).filter(w => w.length > 0);
    this.totalWords = words.length;

    const { count, occurrences } = countFillerWords(text);
    this.fillerCount = count;
    this.fillerOccurrences = occurrences;

    // Fallback trigger if Web Audio is inactive
    if (!this.analyser) {
      this.isSpeaking = true;
      if (this.fallbackTimeout) clearTimeout(this.fallbackTimeout);
      this.fallbackTimeout = setTimeout(() => {
        this.isSpeaking = false;
      }, VOICE_CONFIG.FALLBACK_DEBOUNCE_MS);
    }
  }

  /**
   * Calculates a composite communication score (0-100%) based on pacing, fillers, and pauses.
   */
  getCommunicationScore() {
    const wpm = this.speakingTime > 0 ? (this.totalWords / this.speakingTime) * 60 : 0;
    
    // 1. Speaking Pace Score (40% Weight)
    let paceScore = 100;
    if (wpm > 0) {
      if (wpm >= VOICE_CONFIG.IDEAL_WPM_MIN && wpm <= VOICE_CONFIG.IDEAL_WPM_MAX) {
        paceScore = 100;
      } else if (wpm < VOICE_CONFIG.IDEAL_WPM_MIN) {
        paceScore = Math.max(50, 100 - (VOICE_CONFIG.IDEAL_WPM_MIN - wpm) * VOICE_CONFIG.SLOW_PACE_PENALTY);
      } else {
        paceScore = Math.max(50, 100 - (wpm - VOICE_CONFIG.IDEAL_WPM_MAX) * VOICE_CONFIG.FAST_PACE_PENALTY);
      }
    } else {
      paceScore = 100;
    }

    // 2. Filler Word Density Score (40% Weight)
    let fillerScore = 100;
    if (this.totalWords > 0) {
      const density = (this.fillerCount / this.totalWords) * 100;
      fillerScore = Math.max(30, 100 - density * 12); // penalize filler density heavily
    }

    // 3. Pause Flow Score (20% Weight)
    let flowScore = 100;
    if (this.speakingTime > 0) {
      const pauseRatio = this.numLongPauses / (this.speakingTime / 30); // number of long pauses per 30s speaking
      flowScore = Math.max(40, 100 - (pauseRatio / VOICE_CONFIG.MAX_PAUSES_PER_30S) * 20);
    }

    return this.totalWords > 0
      ? Math.round(
          paceScore * VOICE_CONFIG.WEIGHT_WPM +
          fillerScore * VOICE_CONFIG.WEIGHT_FILLER +
          flowScore * VOICE_CONFIG.WEIGHT_FLOW
        )
      : 100;
  }

  /**
   * Retrieves current metric snapshot.
   */
  getMetrics() {
    const wpm = this.speakingTime > 0 ? Math.round((this.totalWords / this.speakingTime) * 60) : 0;
    return {
      wpm,
      totalWords: this.totalWords,
      speakingTime: Math.round(this.speakingTime),
      silenceTime: Math.round(this.silenceTime),
      longestPause: parseFloat(this.longestPause.toFixed(1)),
      numLongPauses: this.numLongPauses,
      fillerCount: this.fillerCount,
      communicationScore: this.getCommunicationScore(),
      fillerOccurrences: this.fillerOccurrences,
      averageAnswerLength: this.getAverageAnswerLength()
    };
  }

  /**
   * Releases and cleans up Web Audio nodes and streams.
   */
  close() {
    if (this.fallbackTimeout) clearTimeout(this.fallbackTimeout);
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
  }
}
