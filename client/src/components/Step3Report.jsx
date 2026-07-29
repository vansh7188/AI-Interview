import React from 'react'
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { motion } from "motion/react"
import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

function Step3Report({ report }) {
  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading Report...</p>
      </div>
    );
  }
  const navigate = useNavigate()
  const eyeContactData = report.eyeContact || (localStorage.getItem("eye_contact_" + (report._id || report.interviewId)) ? JSON.parse(localStorage.getItem("eye_contact_" + (report._id || report.interviewId))) : null);
  const blinkData = report.blink || (localStorage.getItem("blink_" + (report._id || report.interviewId)) ? JSON.parse(localStorage.getItem("blink_" + (report._id || report.interviewId))) : null);
  const voiceData = report.voiceAnalytics || (localStorage.getItem("voice_analytics_" + (report._id || report.interviewId)) ? JSON.parse(localStorage.getItem("voice_analytics_" + (report._id || report.interviewId))) : null);

  const fillerChartData = voiceData && voiceData.fillerOccurrences
    ? Object.keys(voiceData.fillerOccurrences).map(key => ({
        word: key,
        count: voiceData.fillerOccurrences[key]
      })).filter(item => item.count > 0)
    : [];

  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report;

  const questionScoreData = questionWiseScore.map((score, index) => ({
    name: `Q${index + 1}`,
    score: score.score || 0
  }))

  const skills = [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness },
  ];

  let performanceText = "";
  let shortTagline = "";

  if (finalScore >= 8) {
    performanceText = "Ready for job opportunities.";
    shortTagline = "Excellent clarity and structured responses.";
  } else if (finalScore >= 5) {
    performanceText = "Needs minor improvement before interviews.";
    shortTagline = "Good foundation, refine articulation.";
  } else {
    performanceText = "Significant improvement required.";
    shortTagline = "Work on clarity and confidence.";
  }

  const score = finalScore;
  const percentage = (score / 10) * 100;


  const downloadPDF = () => {
  const doc = new jsPDF("p", "mm", "a4");

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  let currentY = 25;

  // ================= TITLE =================
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(34, 197, 94);
  doc.text("AI Interview Performance Report", pageWidth / 2, currentY, {
    align: "center",
  });

  currentY += 5;

  // underline
  doc.setDrawColor(34, 197, 94);
  doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);

  currentY += 15;

  // ================= FINAL SCORE BOX =================
  doc.setFillColor(240, 253, 244);
  doc.roundedRect(margin, currentY, contentWidth, 20, 4, 4, "F");

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(
    `Final Score: ${finalScore}/10`,
    pageWidth / 2,
    currentY + 12,
    { align: "center" }
  );

  currentY += 30;

  // ================= SKILLS BOX =================
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(margin, currentY, contentWidth, 30, 4, 4, "F");

  doc.setFontSize(12);

  doc.text(`Confidence: ${confidence}`, margin + 10, currentY + 10);
  doc.text(`Communication: ${communication}`, margin + 10, currentY + 18);
  doc.text(`Correctness: ${correctness}`, margin + 10, currentY + 26);

  currentY += 45;

  // ================= EYE CONTACT METRICS =================
  if (eyeContactData) {
    doc.setFillColor(240, 253, 244); // light green box
    doc.roundedRect(margin, currentY, contentWidth, 25, 4, 4, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(34, 197, 94); // emerald-500
    doc.text("Eye Contact Metrics", margin + 10, currentY + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Average Eye Contact: ${eyeContactData.percentage}%`, margin + 10, currentY + 17);
    doc.text(`Longest Distraction: ${eyeContactData.longestDistraction}s`, margin + 65, currentY + 17);
    doc.text(`Total Looking Away: ${eyeContactData.timeLookingAway}s`, margin + 120, currentY + 17);

    currentY += 35;
  }

  // ================= BLINK ANALYSIS METRICS =================
  if (blinkData) {
    doc.setFillColor(240, 253, 244); // light green box
    doc.roundedRect(margin, currentY, contentWidth, 25, 4, 4, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(6, 182, 212); // cyan-500
    doc.text("Blink Analysis Metrics", margin + 10, currentY + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Blink Count: ${blinkData.blinkCount}`, margin + 10, currentY + 17);
    doc.text(`Blink Rate: ${blinkData.blinkRate}/min`, margin + 65, currentY + 17);
    doc.text(`Blink Status: ${blinkData.status}`, margin + 120, currentY + 17);

    currentY += 35;
  }

  // ================= VOICE ANALYTICS METRICS =================
  if (voiceData) {
    doc.setFillColor(240, 253, 244); // light green box
    doc.roundedRect(margin, currentY, contentWidth, 28, 4, 4, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(34, 197, 94); // emerald-500
    doc.text("Communication & Voice Metrics", margin + 10, currentY + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    
    const minutes = Math.floor(voiceData.speakingTime / 60);
    const seconds = voiceData.speakingTime % 60;
    const spokenTimeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

    doc.text(`Words / Min (WPM): ${voiceData.wpm}`, margin + 10, currentY + 17);
    doc.text(`Total Words: ${voiceData.totalWords}`, margin + 65, currentY + 17);
    doc.text(`Filler Words: ${voiceData.fillerCount}`, margin + 120, currentY + 17);

    doc.text(`Speaking Time: ${spokenTimeStr}`, margin + 10, currentY + 23);
    doc.text(`Longest Pause: ${voiceData.longestPause}s`, margin + 65, currentY + 23);
    doc.text(`Communication Score: ${voiceData.communicationScore}%`, margin + 120, currentY + 23);

    currentY += 38;
  }

  // ================= ADVICE =================
  let advice = "";

  if (finalScore >= 8) {
    advice =
      "Excellent performance. Maintain confidence and structure. Continue refining clarity and supporting answers with strong real-world examples.";
  } else if (finalScore >= 5) {
    advice =
      "Good foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples.";
  } else {
    advice =
      "Significant improvement required. Focus on structured thinking, clarity, and confident delivery. Practice answering aloud regularly.";
  }

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220);
  doc.roundedRect(margin, currentY, contentWidth, 35, 4, 4);

  doc.setFont("helvetica", "bold");
  doc.text("Professional Advice", margin + 10, currentY + 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  const splitAdvice = doc.splitTextToSize(advice, contentWidth - 20);
  doc.text(splitAdvice, margin + 10, currentY + 20);

  currentY += 50;

  // ================= QUESTION TABLE =================
  autoTable(doc, {
  startY: currentY,
  margin: { left: margin, right: margin },
  head: [["#", "Question", "Score", "Feedback"]],
  body: questionWiseScore.map((q, i) => [
    `${i + 1}`,
    q.question,
    `${q.score}/10`,
    q.feedback,
  ]),
  styles: {
    fontSize: 9,
    cellPadding: 5,
    valign: "top",
  },
  headStyles: {
    fillColor: [34, 197, 94],
    textColor: 255,
    halign: "center",
  },
  columnStyles: {
    0: { cellWidth: 10, halign: "center" }, // index
    1: { cellWidth: 55 }, // question
    2: { cellWidth: 20, halign: "center" }, // score
    3: { cellWidth: "auto" }, // feedback
  },
  alternateRowStyles: {
    fillColor: [249, 250, 251],
  },
});


  doc.save("AI_Interview_Report.pdf");
};

  return (
    <div className='min-h-screen bg-linear-to-br from-gray-50 to-green-50 px-4 sm:px-6 lg:px-10 py-8'>
      <div className='mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div className='md:mb-10 w-full flex items-start gap-4 flex-wrap'>
          <button
            onClick={() => navigate("/history")}
            className='mt-1 p-3 rounded-full bg-white shadow hover:shadow-md transition'><FaArrowLeft className='text-gray-600' /></button>

          <div>
            <h1 className='text-3xl font-bold flex-nowrap text-gray-800'>
              Interview Analytics Dashboard
            </h1>
            <p className='text-gray-500 mt-2'>
              AI-powered performance insights
            </p>

          </div>
        </div>

        <button onClick={downloadPDF} className='bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl shadow-md transition-all duration-300 font-semibold text-sm sm:text-base text-nowrap'>Download PDF</button>
      </div>


      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8'>

        <div className='space-y-6'>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 text-center">

            <h3 className="text-gray-500 mb-4 sm:mb-6 text-sm sm:text-base">
              Overall Performance
            </h3>
            <div className='relative w-20 h-20 sm:w-25 sm:h-25 mx-auto'>
              <CircularProgressbar
                value={percentage}
                text={`${score}/10`}
                styles={buildStyles({
                  textSize: "18px",
                  pathColor: "#10b981",
                  textColor: "#ef4444",
                  trailColor: "#e5e7eb",
                })}
              />
            </div>

            <p className="text-gray-400 mt-3 text-xs sm:text-sm">
              Out of 10
            </p>

            <div className="mt-4">
              <p className="font-semibold text-gray-800 text-sm sm:text-base">
                {performanceText}
              </p>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                {shortTagline}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8'>
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Skill Evaluation
            </h3>

            <div className='space-y-5'>
              {
                skills.map((s, i) => (
                  <div key={i}>
                    <div className='flex justify-between mb-2 text-sm sm:text-base'>

                      <span>{s.label}</span>
                      <span className='font-semibold text-green-600'>{s.value}</span>
                    </div>

                    <div className='bg-gray-200 h-2 sm:h-3 rounded-full'>
                      <div className='bg-green-500 h-full rounded-full'
                        style={{ width: `${s.value * 10}%` }}

                      ></div>

                    </div>


                  </div>
                ))
              }
            </div>

          </motion.div>

          {eyeContactData && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 border border-gray-100 space-y-4 text-left'>
              <h3 className="text-base sm:text-lg font-semibold text-gray-700 flex items-center gap-2 border-b border-gray-100 pb-3">
                <span>👀</span> Eye Contact Report
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-100/50 flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Average Score</span>
                  <span className="text-2xl font-extrabold text-emerald-600 mt-1 font-mono">{eyeContactData.percentage}%</span>
                </div>
                <div className="bg-cyan-50/50 p-3.5 rounded-2xl border border-cyan-100/50 flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Quality</span>
                  <span className={`text-sm font-bold mt-2 px-2 py-0.5 rounded w-fit ${
                    eyeContactData.quality === "Excellent" ? "bg-emerald-100 text-emerald-700" :
                    eyeContactData.quality === "Good" ? "bg-cyan-100 text-cyan-700" :
                    eyeContactData.quality === "Fair" ? "bg-amber-100 text-amber-700" :
                    "bg-rose-100 text-rose-700"
                  }`}>{eyeContactData.quality}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-xs pb-2 border-b border-gray-100">
                  <span className="text-gray-500 font-medium">Longest Distraction</span>
                  <span className="font-bold text-amber-600 font-mono">{eyeContactData.longestDistraction} sec</span>
                </div>
                <div className="flex justify-between items-center text-xs pb-2 border-b border-gray-100">
                  <span className="text-gray-500 font-medium">Total Looking Away</span>
                  <span className="font-bold text-rose-500 font-mono">{eyeContactData.timeLookingAway} sec</span>
                </div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-150">
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Recommendation</p>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed font-medium">
                  {eyeContactData.percentage >= 85
                    ? "Excellent visual engagement! You maintain consistent eye contact. Keep this up during client and panel interviews."
                    : eyeContactData.percentage >= 70
                    ? "Good engagement. Try to minimize brief glances away when formulating complex technical concepts."
                    : "Maintain eye contact during technical explanations. Avoid looking down at notes or keyboard excessively."}
                </p>
              </div>
            </motion.div>
          )}
          {blinkData && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 border border-gray-100 space-y-4 text-left'>
              <h3 className="text-base sm:text-lg font-semibold text-gray-700 flex items-center gap-2 border-b border-gray-100 pb-3">
                <span>👁️</span> Blink Analysis
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-100/50 flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Blinks</span>
                  <span className="text-2xl font-extrabold text-emerald-600 mt-1 font-mono">{blinkData.blinkCount}</span>
                </div>
                <div className="bg-cyan-50/50 p-3.5 rounded-2xl border border-cyan-100/50 flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Blink Rate</span>
                  <span className="text-xl font-extrabold text-cyan-600 mt-1 font-mono text-nowrap">{blinkData.blinkRate}/min</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-gray-100">
                <span className="text-gray-500 font-medium">Blink Status</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                  blinkData.status === "Normal" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                }`}>{blinkData.status}</span>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-150">
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Recommendation</p>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed font-medium">
                  {blinkData.status === "Excessive blinking"
                    ? "Excessive blinking detected. This is often associated with high stress or eye strain. Try to pause and take steady breaths."
                    : blinkData.status === "Low blinking"
                    ? "Low blink rate detected. Remember to blink regularly, especially when staring at screens, to avoid dry eyes and fatigue."
                    : "Your blink rate is healthy and normal. This indicates a composed and focused interview presence."}
                </p>
              </div>
            </motion.div>
          )}

          {voiceData && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 border border-gray-100 space-y-4 text-left'>
              <h3 className="text-base sm:text-lg font-semibold text-gray-700 flex items-center gap-2 border-b border-gray-100 pb-3">
                <span>🗣️</span> Voice & Speech Report
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-100/50 flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-semibold">Speech WPM</span>
                  <span className="text-2xl font-extrabold text-emerald-600 mt-1 font-mono">{voiceData.wpm}</span>
                </div>
                <div className="bg-cyan-50/50 p-3.5 rounded-2xl border border-cyan-100/50 flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-semibold">Speech Score</span>
                  <span className="text-2xl font-extrabold text-cyan-600 mt-1 font-mono">{voiceData.communicationScore}%</span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-gray-500 font-medium">Total Words Spoken</span>
                  <span className="font-bold text-gray-700 font-mono">{voiceData.totalWords}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-gray-500 font-medium">Filler Words Used</span>
                  <span className={`font-bold font-mono ${voiceData.fillerCount > 5 ? "text-amber-500" : "text-emerald-600"}`}>{voiceData.fillerCount}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-gray-500 font-medium">Speaking / Silence</span>
                  <span className="font-bold text-gray-700 font-mono">{Math.floor(voiceData.speakingTime / 60)}m {voiceData.speakingTime % 60}s / {Math.floor(voiceData.silenceTime / 60)}m {voiceData.silenceTime % 60}s</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-gray-500 font-medium">Longest Pause</span>
                  <span className="font-bold text-rose-500 font-mono">{voiceData.longestPause}s <span className="text-[9px] text-gray-400 font-normal">({voiceData.numLongPauses} &gt; 2s)</span></span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-gray-500 font-medium">Avg Answer Length</span>
                  <span className="font-bold text-gray-700 font-mono">{voiceData.averageAnswerLength || 0} words</span>
                </div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-150">
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Recommendation</p>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed font-medium">
                  {voiceData.wpm < 100
                    ? "Your speaking rate is somewhat slow. Try to project confidence by picking up the pace slightly."
                    : voiceData.wpm > 170
                    ? "You speak very quickly. Try to pace your thoughts and pause occasionally to ensure the listener follows clearly."
                    : voiceData.fillerCount > (voiceData.totalWords * 0.05)
                    ? "High density of filler words (um, like, etc.). Try to replace filler sounds with brief silent pauses while thinking."
                    : "Excellent pacing and clear delivery. Your speech rhythm and vocabulary choices are professional."}
                </p>
              </div>
            </motion.div>
          )}

        </div>

        <div className='lg:col-span-2 space-y-6'>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8'>
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-4 sm:mb-6">
              Performance Trend
            </h3>

            <div className='h-64 sm:h-72'>

              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={questionScoreData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Area type="monotone"
                    dataKey="score"
                    stroke="#22c55e"
                    fill="#bbf7d0"
                    strokeWidth={3} />


                </AreaChart>

              </ResponsiveContainer>


            </div>


          </motion.div>

          {voiceData && fillerChartData.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8 text-left'>
              <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-4 sm:mb-6">
                Filler Words Distribution
              </h3>

              <div className='h-64 sm:h-72'>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={fillerChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="word" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8'>
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Question Breakdown
            </h3>
            <div className='space-y-6'>
              {questionWiseScore.map((q, i) => (
                <div key={i} className='bg-gray-50 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200'>

                  <div className='flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4'>
                    <div>
                      <p className="text-xs text-gray-400">
                        Question {i + 1}
                      </p>

                      <p className="font-semibold text-gray-800 text-sm sm:text-base leading-relaxed">
                        {q.question || "Question not available"}
                      </p>
                    </div>


                    <div className='bg-green-100 text-green-600 px-3 py-1 rounded-full font-bold text-xs sm:text-sm w-fit'>
                      {q.score ?? 0}/10
                    </div>
                  </div>

                  <div className='bg-green-50 border border-green-200 p-4 rounded-lg'>
                    <p className='text-xs text-green-600 font-semibold mb-1'>
                      AI Feedback
                    </p>
                    <p className='text-sm text-gray-700 leading-relaxed'>

                      {q.feedback && q.feedback.trim() !== ""
                        ? q.feedback
                        : "No feedback available for this question."}
                    </p>
                  </div>

                </div>
              ))}
            </div>

          </motion.div>





        </div>
      </div>

    </div>
  )
}

export default Step3Report
