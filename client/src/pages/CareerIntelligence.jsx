import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  FaFileUpload,
  FaCheckCircle,
  FaArrowRight,
  FaBrain,
  FaSlidersH,
  FaGraduationCap,
  FaSuitcase,
  FaCode,
  FaProjectDiagram,
  FaAward
} from "react-icons/fa";
import { ROLE_SKILLS_MAP } from "../utils/constants";
import { generateEmbedding, calculateCosineSimilarity } from "../utils/embeddingMatcher";

/**
 * CareerIntelligence - Page component helping candidates analyze their resume,
 * compute ATS matches, map skills dynamically, and launch focused practice sessions.
 */
export default function CareerIntelligence() {
  const navigate = useNavigate();

  // Step state management
  const [resumeFile, setResumeFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState(null);

  // Target job specification
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [manualJD, setManualJD] = useState("");
  const [activeTab, setActiveTab] = useState("select"); // "select" or "manual"

  // Analytics dashboard results
  const [atsScore, setAtsScore] = useState(0);
  const [jobMatchScore, setJobMatchScore] = useState(0);
  const [hiringProbability, setHiringProbability] = useState("Moderate");
  
  const [matchedSkills, setMatchedSkills] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  
  const [keywordAnalysis, setKeywordAnalysis] = useState({
    missing: [],
    recommended: []
  });

  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [roadmap, setRoadmap] = useState([]);

  // Mock Resume Parser
  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResumeFile(file);
    setParsing(true);

    // Simulate extraction latency
    setTimeout(() => {
      // Derive name from filename or default
      const filename = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
      const name = filename.replace(/resume/gi, "").trim() || "Alex Rivera";
      
      setParsedData({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email: `${name.toLowerCase().replace(/\s+/g, "")}@example.com`,
        skills: ["React", "Node.js", "JavaScript", "HTML5", "CSS3", "SQL", "Git"],
        experience: "Software Engineer - 2 years of experience building web applications.",
        education: "B.S. in Computer Science - State University",
        projects: "E-Commerce APIs (Express, Postgres), Developer Portfolio Dashboard (React, Tailwind)"
      });
      setParsing(false);
    }, 1200);
  };

  // Perform dynamic similarity matching and ATS evaluation when parsedData, role, or manualJD changes
  useEffect(() => {
    if (!parsedData) return;

    // 1. Get required target skills list
    let requiredSkills = [];
    if (activeTab === "select") {
      requiredSkills = ROLE_SKILLS_MAP[targetRole] || [];
    } else {
      // Extract words from manual JD to guess required skills
      requiredSkills = Object.keys(ROLE_SKILLS_MAP).reduce((acc, role) => {
        ROLE_SKILLS_MAP[role].forEach(skill => {
          if (manualJD.toLowerCase().includes(skill.toLowerCase()) && !acc.includes(skill)) {
            acc.push(skill);
          }
        });
        return acc;
      }, []);
      if (requiredSkills.length === 0) {
        requiredSkills = ["React", "Node.js", "Docker", "Kubernetes", "System Design"]; // fallback default
      }
    }

    // 2. Map skills
    const resumeSkillsLower = parsedData.skills.map(s => s.toLowerCase());
    const matched = [];
    const missing = [];

    requiredSkills.forEach(skill => {
      if (resumeSkillsLower.includes(skill.toLowerCase())) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });

    setMatchedSkills(matched);
    setMissingSkills(missing);

    // 3. Compute real Cosine Similarity between resume text and JD
    const resumeTextStr = `${parsedData.skills.join(" ")} ${parsedData.experience} ${parsedData.projects}`;
    const targetJDStr = activeTab === "select" 
      ? `Target Job Role: ${targetRole}. Required tech skills: ${requiredSkills.join(", ")}.` 
      : manualJD;

    const resumeVec = generateEmbedding(resumeTextStr, 768);
    const jobVec = generateEmbedding(targetJDStr, 768);
    const similarity = calculateCosineSimilarity(resumeVec, jobVec);
    const calculatedMatch = Math.min(98, Math.round(similarity * 100) + 15); // scaled reasonably
    setJobMatchScore(calculatedMatch);

    // 4. Calculate ATS compatibility score based on formatting and keyword matches
    const keywordMatchRatio = requiredSkills.length > 0 ? matched.length / requiredSkills.length : 0.5;
    const formatScore = 85; // baseline formatting
    const sectionsScore = 90; // extracted all segments
    const calculatedAts = Math.round(formatScore * 0.3 + sectionsScore * 0.3 + (keywordMatchRatio * 100) * 0.4);
    setAtsScore(calculatedAts);

    // 5. Determine Hiring Probability
    const scoreSum = calculatedMatch + calculatedAts;
    if (scoreSum >= 175) setHiringProbability("Very High");
    else if (scoreSum >= 155) setHiringProbability("High");
    else if (scoreSum >= 135) setHiringProbability("Moderate");
    else if (scoreSum >= 115) setHiringProbability("Low");
    else setHiringProbability("Very Low");

    // 6. Keywords Analysis
    const missingKeywords = missing.slice(0, 3);
    const recommendedKeywords = [...matched.slice(0, 2), "Scalability", "Agile methodologies"];
    setKeywordAnalysis({
      missing: missingKeywords,
      recommended: recommendedKeywords
    });

    // 7. Dynamic AI Suggestions
    const suggestions = [];
    if (missing.length > 0) {
      suggestions.push(`Integrate hands-on experience with ${missing.slice(0, 2).join(" and ")}.`);
    }
    suggestions.push("Quantify your project achievements using specific metrics (e.g., 'improved performance by 30%').");
    suggestions.push("Refine your resume formatting to highlight leadership attributes and technical ownership.");
    setAiSuggestions(suggestions);

    // 8. Learning Roadmap
    const learningRoadmap = [];
    const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
    weeks.forEach((week, index) => {
      let focus = "System Design Concepts";
      if (missing[index]) {
        focus = `Master ${missing[index]} fundamentals & setups`;
      } else if (matched[index]) {
        focus = `Advanced patterns in ${matched[index]}`;
      }
      learningRoadmap.push({ week, topic: focus });
    });
    setRoadmap(learningRoadmap);

  }, [parsedData, targetRole, manualJD, activeTab]);

  // Launches personalized interview session
  const startPersonalizedInterview = () => {
    navigate("/interview", {
      state: {
        prefilledRole: targetRole,
        prefilledSkills: missingSkills,
        prefilledExperience: parsedData ? parsedData.experience : "2 years"
      }
    });
  };

  return (
    <div className="relative min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wider">
            Career Portal
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight">
            AI Career Intelligence
          </h1>
          <p className="text-sm md:text-base text-gray-600 font-medium max-w-2xl mx-auto leading-relaxed">
            Analyze your resume, compare it with your dream job, improve ATS compatibility, and prepare for interviews.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Setup Panel (Left side) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Step 1: Upload Resume */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-5 space-y-4 text-left">
              <h3 className="font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-2">
                <span className="bg-emerald-50 text-emerald-700 p-1.5 rounded-lg text-xs">1</span>
                Upload Resume
              </h3>

              {!parsedData && (
                <div
                  onClick={() => document.getElementById("ciResumeUpload").click()}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/20 transition duration-200"
                >
                  <FaFileUpload className="text-3xl text-emerald-600 mx-auto mb-2" />
                  <input
                    type="file"
                    accept="application/pdf"
                    id="ciResumeUpload"
                    className="hidden"
                    onChange={handleResumeUpload}
                  />
                  <p className="text-xs text-gray-500 font-medium">
                    {parsing ? "Parsing PDF..." : "Upload resume (PDF format)"}
                  </p>
                </div>
              )}

              {parsedData && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-emerald-800 text-xs font-semibold">
                    <FaCheckCircle className="text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{resumeFile?.name || "resume.pdf"}</span>
                  </div>

                  <div className="space-y-3 text-xs bg-gray-50 p-4 rounded-xl border border-gray-150">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <FaCode className="text-[10px]" /> Name & Contact
                      </span>
                      <p className="font-semibold text-gray-800 mt-0.5">{parsedData.name}</p>
                      <p className="text-gray-500 font-mono mt-0.2">{parsedData.email}</p>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <FaSlidersH className="text-[10px]" /> Skills
                      </span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {parsedData.skills.map((skill, i) => (
                          <span key={i} className="bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded text-[10px]">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <FaSuitcase className="text-[10px]" /> Experience
                      </span>
                      <p className="text-gray-600 mt-0.5 leading-relaxed font-medium">{parsedData.experience}</p>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <FaGraduationCap className="text-[10px]" /> Education
                      </span>
                      <p className="text-gray-600 mt-0.5 leading-relaxed font-medium">{parsedData.education}</p>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <FaProjectDiagram className="text-[10px]" /> Key Projects
                      </span>
                      <p className="text-gray-600 mt-0.5 leading-relaxed font-medium">{parsedData.projects}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setParsedData(null);
                      setResumeFile(null);
                    }}
                    className="w-full text-center text-xs text-rose-600 hover:text-rose-700 transition font-bold"
                  >
                    Reset & Upload Another
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Target Job Role */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-5 space-y-4 text-left">
              <h3 className="font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-2">
                <span className="bg-emerald-50 text-emerald-700 p-1.5 rounded-lg text-xs">2</span>
                Target Job Specification
              </h3>

              <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setActiveTab("select")}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    activeTab === "select" ? "bg-white text-gray-800 shadow" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Select Role
                </button>
                <button
                  onClick={() => setActiveTab("manual")}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    activeTab === "manual" ? "bg-white text-gray-800 shadow" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Paste JD
                </button>
              </div>

              {activeTab === "select" && (
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Dream Job Role</label>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm font-semibold text-gray-700"
                  >
                    {Object.keys(ROLE_SKILLS_MAP).map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
              )}

              {activeTab === "manual" && (
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Job Description</label>
                  <textarea
                    placeholder="Paste the target job description details here..."
                    rows={4}
                    value={manualJD}
                    onChange={(e) => setManualJD(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 transition text-xs font-medium text-gray-700 resize-none leading-relaxed"
                  />
                </div>
              )}
            </div>

          </div>

          {/* Results Panel (Right side) */}
          <div className="lg:col-span-2 space-y-6">
            {!parsedData ? (
              <div className="bg-white rounded-3xl shadow-md border border-gray-200 p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                <FaBrain className="text-5xl text-gray-300 mb-4 animate-pulse" />
                <h3 className="text-xl font-bold text-gray-700">Awaiting Resume Upload</h3>
                <p className="text-sm text-gray-400 mt-2 max-w-sm leading-relaxed">
                  Upload your professional resume PDF in Step 1 to trigger the Career Intelligence pipeline analytics.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* ATS score Card */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">ATS Compatibility</span>
                    <div className="w-24 h-24">
                      <CircularProgressbar
                        value={atsScore}
                        text={`${atsScore}%`}
                        styles={buildStyles({
                          pathColor: "#10b981",
                          textColor: "#1f2937",
                          trailColor: "#f3f4f6",
                          textSize: "20px"
                        })}
                      />
                    </div>
                  </div>

                  {/* Job Match Card */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col justify-between text-left space-y-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Job Match Score</span>
                      <h4 className="text-2xl font-extrabold text-cyan-600 font-mono mt-1">{jobMatchScore}%</h4>
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-500 rounded-full transition-all duration-1000"
                          style={{ width: `${jobMatchScore}%` }}
                        />
                      </div>
                      <p className="text-[9px] text-gray-400 leading-relaxed font-semibold">
                        Cosine similarity alignment score derived from text embedding vectors.
                      </p>
                    </div>
                  </div>

                  {/* Hiring Probability Card */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col justify-between text-left space-y-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Hiring Probability</span>
                      <span className={`text-xl font-extrabold mt-1.5 px-3 py-1 rounded-lg w-fit ${
                        hiringProbability === "Very High" ? "bg-emerald-100 text-emerald-800 border border-emerald-200" :
                        hiringProbability === "High" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                        hiringProbability === "Moderate" ? "bg-cyan-50 text-cyan-700 border border-cyan-100" :
                        hiringProbability === "Low" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                        "bg-rose-50 text-rose-700 border border-rose-100"
                      }`}>{hiringProbability}</span>
                    </div>
                    <p className="text-[9px] text-gray-400 leading-relaxed font-semibold">
                      Combines ATS compatibility with job match similarity to estimate hiring outlook.
                    </p>
                  </div>

                </div>

                {/* Resume Strength Analysis Card */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm text-left space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-2">
                    Resume Segment Strength
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {[
                      { label: "Technical Skills", val: 8, icon: <FaCode /> },
                      { label: "Projects", val: 7, icon: <FaProjectDiagram /> },
                      { label: "Experience", val: 8, icon: <FaSuitcase /> },
                      { label: "Education", val: 9, icon: <FaGraduationCap /> },
                      { label: "Achievements", val: 6, icon: <FaAward /> }
                    ].map((item, i) => (
                      <div key={i} className="bg-gray-50 p-3 rounded-xl border border-gray-150 flex flex-col items-center text-center">
                        <span className="text-gray-400 text-sm mb-1">{item.icon}</span>
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider leading-tight">{item.label}</span>
                        <span className="text-lg font-bold text-emerald-600 mt-1 font-mono">{item.val}/10</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skills Gap Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Matched Skills */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm text-left space-y-3">
                    <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Matched Skills
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {matchedSkills.length > 0 ? (
                        matchedSkills.map((skill, idx) => (
                          <span key={idx} className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-100">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-400">No matching skills found in the resume.</span>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm text-left space-y-3">
                    <h4 className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Missing Skills
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {missingSkills.length > 0 ? (
                        missingSkills.map((skill, idx) => (
                          <span key={idx} className="bg-rose-50 text-rose-700 px-2.5 py-1 rounded-full text-xs font-bold border border-rose-100">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-emerald-600 font-bold">Excellent! Your resume covers all required skills.</span>
                      )}
                    </div>
                  </div>

                </div>

                {/* Keyword Analysis & AI suggestions */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm text-left space-y-5">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-2">
                      ATS Keyword Analysis
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs leading-relaxed">
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700">Missing ATS Keywords:</span>
                        <p className="text-gray-500 font-medium">
                          {keywordAnalysis.missing.length > 0 ? keywordAnalysis.missing.join(", ") : "None detected"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700">Recommended Keywords:</span>
                        <p className="text-gray-500 font-medium">
                          {keywordAnalysis.recommended.length > 0 ? keywordAnalysis.recommended.join(", ") : "None recommended"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      AI Content Recommendations
                    </h4>
                    <ul className="list-disc pl-4 space-y-2 text-xs text-gray-600 font-medium leading-relaxed">
                      {aiSuggestions.map((suggestion, idx) => (
                        <li key={idx}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Learning Roadmap */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm text-left space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-2">
                    Personalized 4-Week Learning Roadmap
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {roadmap.map((item, i) => (
                      <div key={i} className="bg-gradient-to-br from-slate-50 to-white p-4 rounded-xl border border-gray-200 flex flex-col justify-between space-y-2 relative overflow-hidden">
                        <div className="absolute right-0 top-0 text-slate-100 font-extrabold text-5xl select-none -z-0 translate-x-2 -translate-y-2">
                          {i + 1}
                        </div>
                        <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider z-10">{item.week}</span>
                        <span className="text-xs font-bold text-gray-800 z-10 leading-snug">{item.topic}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Start Personalized Interview Action */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-2xl p-6 shadow-md text-white flex flex-col sm:flex-row justify-between items-center gap-4 text-left">
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold">Ready to Practice for {targetRole}?</h4>
                    <p className="text-xs text-emerald-50 leading-relaxed font-medium">
                      Launch a custom simulated AI interview focused on evaluating your target skills and addressing your identified matching gaps.
                    </p>
                  </div>
                  <button
                    onClick={startPersonalizedInterview}
                    className="bg-white text-emerald-700 hover:bg-emerald-50 transition px-5 py-3 rounded-full text-xs font-bold shadow flex items-center gap-1.5 flex-shrink-0"
                  >
                    Start Personalized Interview <FaArrowRight />
                  </button>
                </div>

                {/* Future Integration Architecture Node */}
                <div className="bg-slate-100/50 rounded-xl p-4 border border-dashed border-gray-300 text-left text-[10px] text-gray-400 font-medium space-y-1.5">
                  <p className="font-bold uppercase tracking-wider text-gray-500">Pipeline Pipeline Registry Config</p>
                  <p className="leading-relaxed">
                    Active System: Word Hashing Embedding Space Model (768-D). Registered placeholders for: 
                    <span className="font-bold"> Sentence Transformers (BERT/Gecko)</span>, 
                    <span className="font-bold"> ATS scoring parser engine</span>, and 
                    <span className="font-bold"> ML Resume Ranking pipeline</span>.
                  </p>
                </div>

              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
