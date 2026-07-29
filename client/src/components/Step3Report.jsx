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
  const eyeContactData = report.eyeContact;
  const blinkData = report.blink;
  const voiceData = report.voiceAnalytics;
  const integrityData = report.interviewIntegrity;
  const faceMissing = report.faceMissing || 0;
  const tabSwitches = report.tabSwitches || 0;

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

  // ================= ADD PAGE 2: INTEGRITY ASSESSMENT =================
  doc.addPage();
  
  // Reset Y coordinate for new page
  let integrityY = 25;
  
  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(34, 197, 94); // emerald-500
  doc.text("Interview Integrity Assessment", pageWidth / 2, integrityY, { align: "center" });
  
  integrityY += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text("Generated using Random Forest Classifier", pageWidth / 2, integrityY + 2, { align: "center" });
  
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, integrityY + 6, pageWidth - margin, integrityY + 6);
  
  integrityY += 18;
  
  // Draw Circular Gauge (Integrity Score)
  const gaugeX = margin + 20;
  const gaugeY = integrityY + 16;
  const gaugeRadius = 15;
  const integrityScoreVal = integrityData?.integrityScore ?? 95;
  
  // Background circle
  doc.setDrawColor(240, 240, 240);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(3);
  doc.circle(gaugeX, gaugeY, gaugeRadius, "FD");
  
  // Colored arc outline (we can draw a circle with the color corresponding to score)
  let gaugeColor = [16, 185, 129]; // green
  if (integrityScoreVal < 35) {
    gaugeColor = [239, 68, 68]; // red
  } else if (integrityScoreVal < 70) {
    gaugeColor = [245, 158, 11]; // amber
  }
  doc.setDrawColor(gaugeColor[0], gaugeColor[1], gaugeColor[2]);
  doc.circle(gaugeX, gaugeY, gaugeRadius, "S");
  
  // Text inside circle
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(50, 50, 50);
  doc.text(`${integrityScoreVal}%`, gaugeX, gaugeY + 1, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.setTextColor(120, 120, 120);
  doc.text("INTEGRITY", gaugeX, gaugeY + 5, { align: "center" });
  
  // Overall Risk & ML Confidence Box next to gauge
  const infoX = margin + 55;
  const infoY = integrityY;
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(infoX, infoY, contentWidth - 55, 32, 4, 4, "F");
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text("OVERALL RISK LEVEL", infoX + 8, infoY + 10);
  
  const riskLevelStr = integrityData?.riskLevel ?? "Low Risk";
  let riskColor = [34, 197, 94]; // green
  if (riskLevelStr.includes("High")) riskColor = [239, 68, 68];
  else if (riskLevelStr.includes("Medium")) riskColor = [245, 158, 11];
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
  doc.text(riskLevelStr, infoX + 8, infoY + 17);
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`ML Classifier Confidence: ${integrityData?.confidence ?? 95}%`, infoX + 8, infoY + 25);
  
  integrityY += 45;
  
  // Horizontal Probability Bar
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text("ML Probability Distribution", margin, integrityY);
  
  integrityY += 5;
  const barWidth = contentWidth;
  const barHeight = 8;
  const barX = margin;
  const barY = integrityY;
  
  // Draw background bar
  doc.setFillColor(240, 243, 246);
  doc.roundedRect(barX, barY, barWidth, barHeight, 3, 3, "F");
  
  // Draw probability zones (green to red zones)
  // Low Risk zone (0% to 35%) - green
  doc.setFillColor(209, 250, 229);
  doc.rect(barX, barY, barWidth * 0.35, barHeight, "F");
  // Medium Risk zone (35% to 70%) - yellow/orange
  doc.setFillColor(254, 243, 199);
  doc.rect(barX + barWidth * 0.35, barY, barWidth * 0.35, barHeight, "F");
  // High Risk zone (70% to 100%) - red
  doc.setFillColor(254, 226, 226);
  doc.rect(barX + barWidth * 0.70, barY, barWidth * 0.30, barHeight, "F");
  
  // Draw marker pointer
  const pred = integrityData?.prediction ?? 0;
  const probVal = integrityData?.probability ?? 0.95;
  const cheatingProb = pred === 1 ? probVal : (1 - probVal);
  
  const markerX = barX + (cheatingProb * barWidth);
  doc.setDrawColor(50, 50, 50);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(1.5);
  doc.circle(markerX, barY + barHeight / 2, 5, "FD"); // draw marker circle
  doc.setFillColor(riskColor[0], riskColor[1], riskColor[2]);
  doc.circle(markerX, barY + barHeight / 2, 2.5, "F"); // draw inner dot
  
  // Labels for probability bar
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text("Low Risk (0%)", barX, barY + barHeight + 5);
  doc.text("Medium Risk", barX + barWidth * 0.5, barY + barHeight + 5, { align: "center" });
  doc.text("High Risk (100%)", barX + barWidth, barY + barHeight + 5, { align: "right" });
  
  integrityY += 22;
  
  // Detailed Telemetry Metrics Table/Grid
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(margin, integrityY, contentWidth, 38, 4, 4, "F");
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text("Eye Contact", margin + 10, integrityY + 10);
  doc.text("Looking Away", margin + 45, integrityY + 10);
  doc.text("Blink Rate", margin + 80, integrityY + 10);
  doc.text("Face Missing", margin + 115, integrityY + 10);
  doc.text("Tab Switches", margin + 150, integrityY + 10);
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(50, 50, 50);
  doc.text(`${eyeContactData ? eyeContactData.percentage : 100}%`, margin + 10, integrityY + 22);
  doc.text(`${eyeContactData ? eyeContactData.timeLookingAway : 0}s`, margin + 45, integrityY + 22);
  doc.text(`${blinkData ? blinkData.blinkRate : 15} BPM`, margin + 80, integrityY + 22);
  doc.text(`${faceMissing}s`, margin + 115, integrityY + 22);
  doc.text(`${tabSwitches}`, margin + 150, integrityY + 22);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text("Stable ratio", margin + 10, integrityY + 29);
  doc.text("Total duration", margin + 45, integrityY + 29);
  doc.text("Avg blinks/min", margin + 80, integrityY + 29);
  doc.text("Camera absence", margin + 115, integrityY + 29);
  doc.text("Focus loss count", margin + 150, integrityY + 29);
  
  integrityY += 50;
  
  // Risk Factors / Reasons Section
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, integrityY, contentWidth, 38, 4, 4);
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(pred === 1 ? "Identified Behavioral Deviations" : "Assessment Risk Factors Check", margin + 10, integrityY + 10);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  
  if (pred === 1) {
    let bulletY = integrityY + 18;
    if (tabSwitches > 2) {
      doc.text("• Frequent tab switching (focus changes detected)", margin + 15, bulletY);
      bulletY += 5;
    }
    if (faceMissing > 5) {
      doc.text("• Long face disappearance (absence from frame)", margin + 15, bulletY);
      bulletY += 5;
    }
    if ((eyeContactData?.percentage || 100) < 70) {
      doc.text("• Low eye contact (gaze deviation from camera)", margin + 15, bulletY);
      bulletY += 5;
    }
    if ((eyeContactData?.timeLookingAway || 0) > 10) {
      doc.text("• Prolonged looking away duration", margin + 15, bulletY);
    }
  } else {
    doc.setTextColor(16, 185, 129); // green
    doc.text("[x] Stable eye contact maintained during session", margin + 15, integrityY + 18);
    doc.text("[x] Minimal looking away duration", margin + 15, integrityY + 23);
    doc.text("[x] No prolonged face disappearance intervals", margin + 15, integrityY + 28);
    doc.text("[x] Focus maintained (very few window switches)", margin + 15, integrityY + 33);
  }
  
  integrityY += 50;
  
  // Metadata & Timestamp
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(`Model Prediction Timestamp: ${new Date().toLocaleString()}`, margin, integrityY);
  
  // Add another page break for the question table to keep page divisions clean
  doc.addPage();
  currentY = 25;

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

          {/* Interview Integrity Assessment Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className='bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 border border-gray-100 space-y-5 text-left'
          >
            <h3 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3">
              <span>🛡️</span> Interview Integrity Assessment
            </h3>

            <div className="grid grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Overall Risk</span>
                <div>
                  {integrityData?.riskLevel === "High Risk" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold animate-pulse">
                      🔴 High Risk
                    </span>
                  ) : integrityData?.riskLevel === "Medium Risk" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                      🟡 Medium Risk
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      🟢 Low Risk
                    </span>
                  )}
                </div>
                <div className="pt-1">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">ML Confidence</span>
                  <span className="text-sm font-extrabold text-gray-700 font-mono">{integrityData?.confidence ?? 95}%</span>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Integrity Score</span>
                <div className="w-16 h-16 sm:w-20 sm:h-20">
                  <CircularProgressbar
                    value={integrityData?.integrityScore ?? 95}
                    text={`${integrityData?.integrityScore ?? 95}%`}
                    styles={buildStyles({
                      textSize: "20px",
                      pathColor: (integrityData?.integrityScore ?? 95) >= 70 ? "#10b981" : (integrityData?.integrityScore ?? 95) >= 35 ? "#f59e0b" : "#ef4444",
                      textColor: "#1f2937",
                      trailColor: "#f3f4f6",
                    })}
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-gray-100"></div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100 flex flex-col">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Eye Contact</span>
                <span className="font-bold text-gray-700 mt-0.5">{eyeContactData ? eyeContactData.percentage : 100}%</span>
              </div>
              <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100 flex flex-col">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Looking Away</span>
                <span className="font-bold text-gray-700 mt-0.5">{eyeContactData ? eyeContactData.timeLookingAway : 0} sec</span>
              </div>
              <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100 flex flex-col">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Blink Rate</span>
                <span className="font-bold text-gray-700 mt-0.5">{blinkData ? blinkData.blinkRate : 15} BPM</span>
              </div>
              <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100 flex flex-col">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Face Missing</span>
                <span className="font-bold text-gray-700 mt-0.5">{faceMissing} sec</span>
              </div>
              <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100 flex flex-col col-span-2">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Tab Switches</span>
                <span className="font-bold text-gray-700 mt-0.5">{tabSwitches}</span>
              </div>
            </div>

            <div className="h-px bg-gray-100"></div>

            <div className="space-y-2">
              <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                {integrityData?.riskLevel === "High Risk" ? "Risk Factors & Reasons" : "Risk Factors"}
              </h4>
              <ul className="text-xs space-y-1.5 font-medium">
                {integrityData?.riskLevel === "High Risk" ? (
                  <>
                    {tabSwitches > 2 && (
                      <li className="flex items-start gap-1.5 text-rose-600">
                        <span>•</span> <span>Frequent tab switching</span>
                      </li>
                    )}
                    {faceMissing > 5 && (
                      <li className="flex items-start gap-1.5 text-rose-600">
                        <span>•</span> <span>Long face disappearance</span>
                      </li>
                    )}
                    {(eyeContactData?.percentage || 100) < 70 && (
                      <li className="flex items-start gap-1.5 text-rose-600">
                        <span>•</span> <span>Low eye contact</span>
                      </li>
                    )}
                    {(eyeContactData?.timeLookingAway || 0) > 10 && (
                      <li className="flex items-start gap-1.5 text-rose-600">
                        <span>•</span> <span>Prolonged looking away</span>
                      </li>
                    )}
                    {tabSwitches <= 2 && faceMissing <= 5 && (eyeContactData?.percentage || 100) >= 70 && (eyeContactData?.timeLookingAway || 0) <= 10 && (
                      <li className="flex items-start gap-1.5 text-rose-600">
                        <span>•</span> <span>Atypical biometric patterns detected by classifier</span>
                      </li>
                    )}
                  </>
                ) : (
                  <>
                    <li className="flex items-center gap-1.5 text-emerald-600">
                      <span>✓</span> <span>Stable eye contact</span>
                    </li>
                    <li className="flex items-center gap-1.5 text-emerald-600">
                      <span>✓</span> <span>Minimal looking away</span>
                    </li>
                    <li className="flex items-center gap-1.5 text-emerald-600">
                      <span>✓</span> <span>No prolonged face disappearance</span>
                    </li>
                    <li className="flex items-center gap-1.5 text-emerald-600">
                      <span>✓</span> <span>Very few tab switches</span>
                    </li>
                  </>
                )}
              </ul>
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
