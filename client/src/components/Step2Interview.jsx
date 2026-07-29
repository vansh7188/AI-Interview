import React from 'react'
import maleVideo from "../assets/videos/male-ai.mp4"
import femaleVideo from "../assets/videos/female-ai.mp4"
import Timer from './Timer'
import { motion } from "motion/react"
import { FaMicrophone, FaMicrophoneSlash, FaCheckCircle, FaTimesCircle, FaExclamationTriangle } from "react-icons/fa";
import { useState } from 'react'
import { useRef } from 'react'
import { useEffect } from 'react'
import axios from "axios"
import { ServerUrl } from '../App'
import { BsArrowRight } from 'react-icons/bs'
import WebcamPreview from './WebcamPreview'
import { VoiceAnalyticsManager } from '../utils/voiceAnalytics'
import { auth } from '../utils/firebase'

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions, userName } = interviewData;
  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [hasConfirmedHardware, setHasConfirmedHardware] = useState(false);
  const [isCameraAllowed, setIsCameraAllowed] = useState(null);

  const [isMicOn, setIsMicOn] = useState(true);
  const recognitionRef = useRef(null);
  const [isAIPlaying, setIsAIPlaying] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [timeLeft, setTimeLeft] = useState(
    questions[0]?.timeLimit || 60
  );
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");

  // Voice Analytics integration
  const [voiceMetrics, setVoiceMetrics] = useState({
    wpm: 0,
    totalWords: 0,
    speakingTime: 0,
    silenceTime: 0,
    longestPause: 0,
    numLongPauses: 0,
    fillerCount: 0,
    communicationScore: 100
  });
  const voiceAnalyticsRef = useRef(new VoiceAnalyticsManager());


  const videoRef = useRef(null);

  const currentQuestion = questions[currentIndex];


  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      // Try known female voices first
      const femaleVoice =
        voices.find(v =>
          v.name.toLowerCase().includes("zira") ||
          v.name.toLowerCase().includes("samantha") ||
          v.name.toLowerCase().includes("female")
        );

      if (femaleVoice) {
        setSelectedVoice(femaleVoice);
        setVoiceGender("female");
        return;
      }

      // Try known male voices
      const maleVoice =
        voices.find(v =>
          v.name.toLowerCase().includes("david") ||
          v.name.toLowerCase().includes("mark") ||
          v.name.toLowerCase().includes("male")
        );

      if (maleVoice) {
        setSelectedVoice(maleVoice);
        setVoiceGender("male");
        return;
      }

      // Fallback: first voice (assume female)
      setSelectedVoice(voices[0]);
      setVoiceGender("female");
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

  }, [])

  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;


  /* ---------------- SPEAK FUNCTION ---------------- */
  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !selectedVoice) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      // Add natural pauses after commas and periods
      const humanText = text
        .replace(/,/g, ", ... ")
        .replace(/\./g, ". ... ");

      const utterance = new SpeechSynthesisUtterance(humanText);

      utterance.voice = selectedVoice;

      // Human-like pacing
      utterance.rate = 0.92;     // slightly slower than normal
      utterance.pitch = 1.05;    // small warmth
      utterance.volume = 1;

      utterance.onstart = () => {
        setIsAIPlaying(true);
        stopMic()
        videoRef.current?.play();
      };


      utterance.onend = () => {
        videoRef.current?.pause();
        videoRef.current.currentTime = 0;
        setIsAIPlaying(false);



        if (isMicOn) {
          startMic();
        }
        setTimeout(() => {
          setSubtitle("");
          resolve();
        }, 300);
      };


      setSubtitle(text);

      window.speechSynthesis.speak(utterance);
    });
  };


  useEffect(() => {
    if (!selectedVoice || !hasConfirmedHardware) {
      return;
    }
    const runIntro = async () => {
      if (isIntroPhase) {
        await speakText(
          `Hi ${userName}, it's great to meet you today. I hope you're feeling confident and ready.`
        );

        await speakText(
          "I'll ask you a few questions. Just answer naturally, and take your time. Let's begin."
        );

        setIsIntroPhase(false)
      } else if (currentQuestion) {
        await new Promise(r => setTimeout(r, 800));

        // If last question (hard level)
        if (currentIndex === questions.length - 1) {
          await speakText("Alright, this one might be a bit more challenging.");
        }

        await speakText(currentQuestion.question);

        if (isMicOn) {
          startMic();
        }
      }

    }

    runIntro()


  }, [selectedVoice, isIntroPhase, currentIndex, hasConfirmedHardware])



  useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestion) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0;
        }
        return prev - 1

      })
    }, 1000);

    return () => clearInterval(timer)

  }, [isIntroPhase, currentIndex])

  useEffect(() => {
  if (!isIntroPhase && currentQuestion) {
    setTimeLeft(currentQuestion.timeLimit || 60);
  }
}, [currentIndex]);


  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) return;

    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript =
        event.results[event.results.length - 1][0].transcript;

      setAnswer((prev) => prev + " " + transcript);
    };

    recognitionRef.current = recognition;

  }, []);

  // Voice Analytics audio initialization
  useEffect(() => {
    const manager = voiceAnalyticsRef.current;
    manager.initAudio();
    return () => {
      manager.close();
    };
  }, []);

  // Periodically update speaking/silence durations and persist metrics
  useEffect(() => {
    if (isIntroPhase) return;

    const timer = setInterval(() => {
      const manager = voiceAnalyticsRef.current;
      manager.updateTime(performance.now());
      const metrics = manager.getMetrics();
      setVoiceMetrics(metrics);

      if (interviewId) {
        localStorage.setItem("voice_analytics_" + interviewId, JSON.stringify(metrics));
      }
    }, 200);

    return () => clearInterval(timer);
  }, [isIntroPhase, interviewId]);

  // Feed transcription updates to Voice Analytics in real time
  useEffect(() => {
    voiceAnalyticsRef.current.updateTranscript(answer);
  }, [answer]);


  const startMic = () => {
    if (recognitionRef.current && !isAIPlaying) {
      try {
        recognitionRef.current.start();
      } catch { }
    }
  };

  const stopMic = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };
  const toggleMic = () => {
    if (isMicOn) {
      stopMic();
    } else {
      startMic();
    }
    setIsMicOn(!isMicOn);
  };


  const submitAnswer = async () => {
    if (isSubmitting) return;
    stopMic()
    setIsSubmitting(true)
    
    // Log final answer word count in the voice analytics manager
    voiceAnalyticsRef.current.submitAnswer(answer);

    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken() : null
      const headers = {}
      if (token) {
        headers["Authorization"] = `Bearer ${token}`
      }
      const result = await axios.post(ServerUrl + "/api/interview/submit-answer", {
        interviewId,
        questionIndex: currentIndex,
        answer,
        timeTaken:
          currentQuestion.timeLimit - timeLeft,
      } , {
        headers,
        withCredentials:true
      })

      setFeedback(result.data.feedback)
      speakText(result.data.feedback)
      setIsSubmitting(false)
    } catch (error) {
      console.log(error)
      setIsSubmitting(false)
    }
  }

  const handleNext =async () => {
    setAnswer("");
    setFeedback("");

    if (currentIndex + 1 >= questions.length) {
      finishInterview();
      return;
    }

    await speakText("Alright, let's move to the next question.");

    setCurrentIndex(currentIndex + 1);
    setTimeout(() => {
      if (isMicOn) startMic();
    }, 500);

   
  }

  const finishInterview = async () => {
    stopMic()
    setIsMicOn(false)
    
    // Fetch cached visual metrics and current voice metrics
    const eyeContact = JSON.parse(localStorage.getItem('eye_contact_' + interviewId) || 'null');
    const blink = JSON.parse(localStorage.getItem('blink_' + interviewId) || 'null');
    const voiceAnalytics = voiceAnalyticsRef.current.getMetrics();
    const faceMissing = parseInt(localStorage.getItem('face_missing_' + interviewId) || '0', 10);
    const tabSwitches = parseInt(localStorage.getItem('tab_switches_' + interviewId) || '0', 10);

    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken() : null
      const headers = {}
      if (token) {
        headers["Authorization"] = `Bearer ${token}`
      }
      const result = await axios.post(ServerUrl+ "/api/interview/finish" , { 
        interviewId,
        eyeContact,
        blink,
        voiceAnalytics,
        faceMissing,
        tabSwitches
      } , {
        headers,
        withCredentials:true
      })

      console.log(result.data)
      onFinish(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    let lastSwitchTime = 0;
    localStorage.setItem('tab_switches_' + interviewId, '0');

    const handleSwitch = () => {
      const now = Date.now();
      if (now - lastSwitchTime > 1000) {
        lastSwitchTime = now;
        const currentCount = parseInt(localStorage.getItem('tab_switches_' + interviewId) || '0', 10);
        localStorage.setItem('tab_switches_' + interviewId, (currentCount + 1).toString());
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleSwitch();
      }
    };

    const handleBlur = () => {
      handleSwitch();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [interviewId]);


   useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestion) return;

    if (timeLeft === 0 && !isSubmitting && !feedback) {
      submitAnswer()
    }
  }, [timeLeft]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current.abort();
      }

      window.speechSynthesis.cancel();
    };
  }, []);







  return (
    <div className='min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>
      <div className='w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden'>

        {/* video section */}
        <div className='w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200'>
          <div className='w-full max-w-md rounded-2xl overflow-hidden shadow-xl'>
            <video
              src={videoSource}
              key={videoSource}
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              className="w-full h-auto object-cover"
            />
          </div>

          {/* User Webcam Preview */}
          <div className='w-full max-w-md rounded-2xl overflow-hidden shadow-lg border border-gray-100'>
            <WebcamPreview 
              interviewId={interviewId}
              onPermissionChange={(allowed) => setIsCameraAllowed(allowed)} 
            />
          </div>

          {/* subtitle */}
          {subtitle && (
            <div className='w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm'>
              <p className='text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed'>{subtitle}</p>
            </div>
          )}


          {/* timer Area */}
          <div className='w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5'>
            <div className='flex justify-between items-center'>
              <span className='text-sm text-gray-500'>
                Interview Status
              </span>
              {isAIPlaying && <span className='text-sm font-semibold text-emerald-600'>
                {isAIPlaying ? "AI Speaking" : ""}
              </span>}
            </div>

            <div className="h-px bg-gray-200"></div>

            <div className='flex justify-center'>

              <Timer timeLeft={timeLeft} totalTime={currentQuestion?.timeLimit} />
            </div>

            <div className="h-px bg-gray-200"></div>

            <div className='grid grid-cols-2 gap-6 text-center'>
              <div>
                <span className='text-2xl font-bold text-emerald-600'>{currentIndex + 1}</span>
                <span className='text-xs text-gray-400'>Current Questions</span>
              </div>

              <div>
                <span className='text-2xl font-bold text-emerald-600'>{questions.length}</span>
                <span className='text-xs text-gray-400'>Total Questions</span>
              </div>
            </div>


          </div>

          {/* Voice Analytics Dashboard Card */}
          {!isIntroPhase && hasConfirmedHardware && (
            <div className="w-full max-w-md bg-white border border-gray-250 rounded-2xl shadow-md p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-150">
                <span className="font-bold text-gray-800 flex items-center gap-2 text-sm sm:text-base">
                  🗣️ Communication Analysis
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 animate-pulse text-nowrap">
                  Live Feedback
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50/40 p-3.5 rounded-2xl border border-emerald-100/50 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Words / Min</span>
                  <span className="text-2xl font-extrabold text-emerald-600 font-mono mt-0.5">{voiceMetrics.wpm}</span>
                </div>
                <div className="bg-cyan-50/40 p-3.5 rounded-2xl border border-cyan-100/50 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Speech Score</span>
                  <span className="text-2xl font-extrabold text-cyan-600 font-mono mt-0.5">{voiceMetrics.communicationScore}%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs text-left">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Words:</span>
                  <span className="font-bold text-gray-700 font-mono">{voiceMetrics.totalWords}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Fillers:</span>
                  <span className={`font-bold font-mono ${voiceMetrics.fillerCount > 5 ? "text-amber-500 font-extrabold animate-pulse" : "text-gray-700"}`}>{voiceMetrics.fillerCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Speaking Time:</span>
                  <span className="font-bold text-gray-700 font-mono">{Math.floor(voiceMetrics.speakingTime / 60)}m {voiceMetrics.speakingTime % 60}s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Silence Time:</span>
                  <span className="font-bold text-gray-700 font-mono">{Math.floor(voiceMetrics.silenceTime / 60)}m {voiceMetrics.silenceTime % 60}s</span>
                </div>
                <div className="flex justify-between col-span-2 col-start-1">
                  <span className="text-gray-400">Longest Pause:</span>
                  <span className="font-bold text-gray-700 font-mono">{voiceMetrics.longestPause}s <span className="text-[9px] font-normal text-gray-400">({voiceMetrics.numLongPauses} pauses &gt;2s)</span></span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Text section */}

        <div className='flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative'>
          <h2 className='text-xl sm:text-2xl font-bold text-emerald-600 mb-6'>
            AI Smart Interview
          </h2>

          {hasConfirmedHardware ? (
            <>
              {!isIntroPhase && (<div className='relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm'>
                <p className='text-xs sm:text-sm text-gray-400 mb-2'>
                  Question {currentIndex + 1} of {questions.length}
                </p>

                <div className='text-base sm:text-lg font-semibold text-gray-800 leading-relaxed '>{currentQuestion?.question}</div>
              </div>)
              }
              <textarea
                placeholder="Type your answer here..."
                onChange={(e) => setAnswer(e.target.value)}
                value={answer}
                className="flex-1 bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800" />


             {!feedback ? ( <div className='flex items-center gap-4 mt-6'>
                <motion.button
                  onClick={toggleMic}
                  whileTap={{ scale: 0.9 }}
                  className='w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-black text-white shadow-lg'>
                  {isMicOn ? <FaMicrophone size={20} /> : <FaMicrophoneSlash size={20}/>}
                </motion.button>

                <motion.button
                onClick={submitAnswer}
                disabled={isSubmitting}
                  whileTap={{ scale: 0.95 }}
                  className='flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:bg-gray-500'>
                  {isSubmitting?"Submitting...":"Submit Answer"}

                </motion.button>

              </div>):(
                <motion.div 
                 initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                className='mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm'>
                  <p className='text-emerald-700 font-medium mb-4'>{feedback}</p>

                  <button
                  onClick={handleNext}

                   className='w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1'>
                    Next Question <BsArrowRight size={18}/>
                  </button>

                </motion.div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-between">
              <div className="space-y-6">
                <div>
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                    Device Check
                  </span>
                  <h3 className="text-2xl font-bold text-gray-800 mt-2">
                    Prepare for your Interview
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    Let's make sure everything is working perfectly before we start.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Camera Check */}
                  <div className="flex items-start space-x-3 bg-gray-50 border border-gray-100 p-4 rounded-xl">
                    <div className="mt-0.5">
                      {isCameraAllowed === true ? (
                        <FaCheckCircle className="text-emerald-500 text-lg" />
                      ) : isCameraAllowed === false ? (
                        <FaExclamationTriangle className="text-amber-500 text-lg" />
                      ) : (
                        <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Camera Access</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {isCameraAllowed === true 
                          ? "Camera detected and live feed active." 
                          : isCameraAllowed === false 
                          ? "Camera is blocked or unavailable. You can still continue, but video features will be disabled." 
                          : "Requesting access to your camera..."}
                      </p>
                    </div>
                  </div>

                  {/* Audio / Mic Check */}
                  <div className="flex items-start space-x-3 bg-gray-50 border border-gray-100 p-4 rounded-xl">
                    <div className="mt-0.5">
                      {"webkitSpeechRecognition" in window ? (
                        <FaCheckCircle className="text-emerald-500 text-lg" />
                      ) : (
                        <FaTimesCircle className="text-rose-500 text-lg" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Voice Recognition</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {"webkitSpeechRecognition" in window 
                          ? "Browser speech engine is compatible and ready." 
                          : "Your browser does not support Speech Recognition. Please use Google Chrome or Microsoft Edge."}
                      </p>
                    </div>
                  </div>

                  {/* Tips Check */}
                  <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl">
                    <p className="text-xs font-semibold text-emerald-800 mb-1.5 uppercase tracking-wider">Quick Interview Tips</p>
                    <ul className="list-disc list-inside text-xs text-emerald-700 space-y-1">
                      <li>Ensure your room has good lighting and you are clearly visible.</li>
                      <li>Find a quiet environment to allow clear voice recording.</li>
                      <li>Speak clearly and pace yourself; there's no rush!</li>
                    </ul>
                  </div>
                </div>
              </div>

              <motion.button
                onClick={() => setHasConfirmedHardware(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-4 rounded-2xl shadow-lg hover:opacity-95 transition font-semibold text-center mt-8 cursor-pointer"
              >
                Enter Interview Room
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Step2Interview
