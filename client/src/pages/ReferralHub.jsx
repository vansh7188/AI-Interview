import React, { useState } from "react";
import { motion } from "motion/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  FaUserAstronaut,
  FaBriefcase,
  FaBuilding,
  FaMapMarkerAlt,
  FaFileAlt,
  FaChartPie,
  FaListOl,
  FaCheckCircle,
  FaMinusCircle,
  FaTimesCircle,
  FaPaperPlane,
  FaUserPlus,
  FaLinkedin,
  FaGithub,
  FaExternalLinkAlt
} from "react-icons/fa";

/**
 * ReferralHub - Connects job seekers with employees willing to refer them.
 * Includes applicant resume ranking, candidate cards, and referral analytics.
 */
export default function ReferralHub() {
  const [activeModuleTab, setActiveModuleTab] = useState("seeker"); // "seeker" or "employee"

  // Seeker State
  const [seekerForm, setSeekerForm] = useState({
    targetCompany: "",
    targetJob: "",
    experience: "",
    location: "",
    portfolio: "",
    linkedin: "",
    github: "",
    coverLetter: ""
  });
  const [seekerApplications, setSeekerApplications] = useState([
    { id: 1, company: "Google", job: "Software Engineer", exp: "2 years", loc: "Mountain View", status: "Pending" },
    { id: 2, company: "Stripe", job: "Backend Developer", exp: "3 years", loc: "Remote", status: "Open" },
  ]);

  // Employee State
  const [employeeReferrals, setEmployeeReferrals] = useState([
    { id: 1, company: "Meta", role: "AI Research Engineer", dept: "AI Infra", loc: "Seattle", expReq: "4+ years", capacity: 3, deadline: "2026-09-30", notes: "Referrals for core engineering positions." },
    { id: 2, company: "Microsoft", role: "DevOps Engineer", dept: "Azure Cloud", loc: "Redmond", expReq: "2+ years", capacity: 2, deadline: "2026-08-15", notes: "Kubernetes/Terraform experience required." }
  ]);

  const [newReferralForm, setNewReferralForm] = useState({
    company: "",
    role: "",
    dept: "",
    loc: "",
    expReq: "",
    capacity: 5,
    deadline: "",
    notes: ""
  });

  // AI Resume Ranking Mock Dataset (Initial Top Candidates)
  const [candidates, setCandidates] = useState([
    {
      id: 1,
      name: "Rahul Sharma",
      resumeScore: 95,
      atsScore: 93,
      jobMatch: 96,
      projects: ["AI Interview Platform", "High-Throughput Chat Broker"],
      skills: ["React", "Node.js", "Docker", "AWS", "System Design"],
      education: "B.S. in Computer Science - IIT",
      experience: "Software Engineer at TechCorp - 3 years",
      portfolio: "https://rahul.dev",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      recommendation: "Recommended"
    },
    {
      id: 2,
      name: "Priya Gupta",
      resumeScore: 91,
      atsScore: 89,
      jobMatch: 92,
      projects: ["E-Commerce Backend API", "Microservices Payment System"],
      skills: ["Node.js", "Express", "MongoDB", "Postgres", "Redis"],
      education: "M.S. in Software Engineering - State University",
      experience: "Backend Developer at StartupX - 2 years",
      portfolio: "https://priyagupta.com",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      recommendation: "Strong Match"
    },
    {
      id: 3,
      name: "Aman Singh",
      resumeScore: 88,
      atsScore: 86,
      jobMatch: 89,
      projects: ["React Component Library", "Task Management SPA"],
      skills: ["React", "TypeScript", "JavaScript", "HTML5", "CSS3"],
      education: "B.S. in Computer Science - Global College",
      experience: "Frontend Engineer - 2 years",
      portfolio: "https://amansingh.dev",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      recommendation: "Good Match"
    },
    {
      id: 4,
      name: "Rohan Verma",
      resumeScore: 72,
      atsScore: 70,
      jobMatch: 73,
      projects: ["Web Scraper CLI", "Automated Flask API"],
      skills: ["Python", "SQL", "Flask", "Linux"],
      education: "B.Tech in IT - Technical College",
      experience: "Junior Developer - 1 year",
      portfolio: "https://rohanverma.dev",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      recommendation: "Consider"
    },
    {
      id: 5,
      name: "Shreya Iyer",
      resumeScore: 60,
      atsScore: 58,
      jobMatch: 61,
      projects: ["Simple Android Calculator", "Java Tic-Tac-Toe"],
      skills: ["Java", "Android", "SQL"],
      education: "B.C.A - National Institute",
      experience: "Graduate Intern - 6 months",
      portfolio: "https://shreya.dev",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      recommendation: "Consider"
    },
    {
      id: 6,
      name: "Karan Johar",
      resumeScore: 52,
      atsScore: 49,
      jobMatch: 53,
      projects: ["static landing page"],
      skills: ["HTML", "CSS", "Bootstrap"],
      education: "B.Com - Commerce College",
      experience: "No professional experience",
      portfolio: "https://karan.dev",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      recommendation: "Consider"
    }
  ]);

  const [showAllApplicants, setShowAllApplicants] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(candidates[0]);

  // Seeker Application Submit
  const handleSeekerSubmit = (e) => {
    e.preventDefault();
    if (!seekerForm.targetCompany || !seekerForm.targetJob) return;
    
    const newApp = {
      id: seekerApplications.length + 1,
      company: seekerForm.targetCompany,
      job: seekerForm.targetJob,
      exp: seekerForm.experience || "2 years",
      loc: seekerForm.location || "Remote",
      status: "Open"
    };

    setSeekerApplications([newApp, ...seekerApplications]);
    setSeekerForm({
      targetCompany: "",
      targetJob: "",
      experience: "",
      location: "",
      portfolio: "",
      linkedin: "",
      github: "",
      coverLetter: ""
    });
  };

  // Employee Post Referral Submit
  const handleEmployeeSubmit = (e) => {
    e.preventDefault();
    if (!newReferralForm.company || !newReferralForm.role) return;

    const newRef = {
      id: employeeReferrals.length + 1,
      ...newReferralForm
    };

    setEmployeeReferrals([newRef, ...employeeReferrals]);
    setNewReferralForm({
      company: "",
      role: "",
      dept: "",
      loc: "",
      expReq: "",
      capacity: 5,
      deadline: "",
      notes: ""
    });
  };

  // Recruiter action triggers
  const updateCandidateStatus = (id, status) => {
    setCandidates(candidates.map(c => {
      if (c.id === id) {
        return { ...c, recommendation: status };
      }
      return c;
    }));
    // Synchronize selectedCandidate view
    if (selectedCandidate.id === id) {
      setSelectedCandidate(prev => ({ ...prev, recommendation: status }));
    }
  };

  // Top 5 vs All applicant list logic
  const displayedCandidates = showAllApplicants ? candidates : candidates.slice(0, 5);

  // Analytics derivations
  const openReferrals = employeeReferrals.length;
  const totalApps = candidates.length + seekerApplications.length;
  const avgResumeScore = Math.round(candidates.reduce((acc, c) => acc + c.resumeScore, 0) / candidates.length);
  const avgAtsScore = Math.round(candidates.reduce((acc, c) => acc + c.atsScore, 0) / candidates.length);

  return (
    <div className="relative min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="bg-cyan-100 text-cyan-800 text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wider">
            Referral Network
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight">
            Referral Hub
          </h1>
          <p className="text-sm md:text-base text-gray-600 font-medium max-w-2xl mx-auto leading-relaxed">
            Connect job seekers with employees willing to refer them, rank candidate applications automatically, and track referral funnels.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex justify-center">
          <div className="bg-white border border-gray-200 p-1.5 rounded-2xl flex max-w-md w-full shadow-sm text-sm font-semibold">
            <button
              onClick={() => setActiveModuleTab("seeker")}
              className={`flex-1 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 ${
                activeModuleTab === "seeker" ? "bg-slate-900 text-white shadow-lg" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              <FaUserAstronaut /> Looking for Referral
            </button>
            <button
              onClick={() => setActiveModuleTab("employee")}
              className={`flex-1 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 ${
                activeModuleTab === "employee" ? "bg-slate-900 text-white shadow-lg" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              <FaUserPlus /> Give Referral
            </button>
          </div>
        </div>

        {/* Tab Modules */}
        {activeModuleTab === "seeker" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left Column Seeker Form */}
            <form onSubmit={handleSeekerSubmit} className="lg:col-span-1 bg-white border border-gray-200 p-6 rounded-2xl shadow-md space-y-4 text-left">
              <h3 className="font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-2">
                <FaPaperPlane className="text-emerald-600" /> Ask for a Referral
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Target Company</label>
                  <div className="relative">
                    <FaBuilding className="absolute top-3.5 left-3 text-gray-400" />
                    <input
                      type="text"
                      placeholder="e.g. Google, Stripe"
                      required
                      value={seekerForm.targetCompany}
                      onChange={(e) => setSeekerForm({ ...seekerForm, targetCompany: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm text-gray-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Target Job Title</label>
                  <div className="relative">
                    <FaBriefcase className="absolute top-3.5 left-3 text-gray-400" />
                    <input
                      type="text"
                      placeholder="e.g. Backend Developer"
                      required
                      value={seekerForm.targetJob}
                      onChange={(e) => setSeekerForm({ ...seekerForm, targetJob: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm text-gray-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Experience</label>
                    <input
                      type="text"
                      placeholder="e.g. 3 years"
                      value={seekerForm.experience}
                      onChange={(e) => setSeekerForm({ ...seekerForm, experience: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm text-gray-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Location</label>
                    <div className="relative">
                      <FaMapMarkerAlt className="absolute top-3 left-3 text-gray-400" />
                      <input
                        type="text"
                        placeholder="e.g. Remote"
                        value={seekerForm.location}
                        onChange={(e) => setSeekerForm({ ...seekerForm, location: e.target.value })}
                        className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm text-gray-800"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Portfolio URL</label>
                  <input
                    type="url"
                    placeholder="https://portfolio.com"
                    value={seekerForm.portfolio}
                    onChange={(e) => setSeekerForm({ ...seekerForm, portfolio: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm text-gray-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">LinkedIn URL</label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com"
                      value={seekerForm.linkedin}
                      onChange={(e) => setSeekerForm({ ...seekerForm, linkedin: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm text-gray-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">GitHub URL</label>
                    <input
                      type="url"
                      placeholder="https://github.com"
                      value={seekerForm.github}
                      onChange={(e) => setSeekerForm({ ...seekerForm, github: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm text-gray-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Cover Letter (Optional)</label>
                  <textarea
                    placeholder="Provide a brief summary of why you would be a great referral..."
                    rows={3}
                    value={seekerForm.coverLetter}
                    onChange={(e) => setSeekerForm({ ...seekerForm, coverLetter: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 transition text-xs font-medium text-gray-700 resize-none leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Upload Resume (PDF)</label>
                  <div className="border border-dashed border-gray-300 rounded-xl p-3 text-center hover:border-emerald-500 transition cursor-pointer">
                    <span className="text-[10px] text-gray-400 font-semibold">Click to attach resume</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-black text-white py-3 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 mt-2"
              >
                Submit Request <FaPaperPlane />
              </button>
            </form>

            {/* Right Column Seeker List */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-md text-left space-y-4">
                <h3 className="font-bold text-gray-800 border-b border-gray-100 pb-2">
                  My Referral Requests
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-150 text-gray-400 font-bold uppercase tracking-wider">
                        <th className="pb-3 pr-2">Company</th>
                        <th className="pb-3 pr-2">Job Title</th>
                        <th className="pb-3 pr-2">Exp</th>
                        <th className="pb-3 pr-2">Location</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {seekerApplications.map((app) => (
                        <tr key={app.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition">
                          <td className="py-4 font-bold text-gray-800 pr-2">{app.company}</td>
                          <td className="py-4 font-medium text-gray-600 pr-2">{app.job}</td>
                          <td className="py-4 text-gray-500 pr-2 font-mono">{app.exp}</td>
                          <td className="py-4 text-gray-500 pr-2">{app.loc}</td>
                          <td className="py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              app.status === "Open" ? "bg-blue-550/20 text-blue-700" :
                              app.status === "Pending" ? "bg-amber-100 text-amber-700" :
                              "bg-gray-150 text-gray-600"
                            }`}>{app.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="space-y-10">
            
            {/* Analytics Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
              {[
                { label: "Open Referrals", val: openReferrals, icon: <FaBuilding className="text-cyan-500" /> },
                { label: "Total Applications", val: totalApps, icon: <FaFileAlt className="text-emerald-500" /> },
                { label: "Avg Resume Score", val: `${avgResumeScore}%`, icon: <FaChartPie className="text-purple-500" /> },
                { label: "Avg ATS Score", val: `${avgAtsScore}%`, icon: <FaListOl className="text-orange-500" /> }
              ].map((item, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{item.label}</span>
                    <h4 className="text-2xl font-extrabold text-gray-800 font-mono leading-none">{item.val}</h4>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-150 text-base">
                    {item.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Main Employee Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Seeker List & AI Ranking Table (Left side 2 cols) */}
              <div className="lg:col-span-2 space-y-6">
                
                <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-md text-left space-y-5">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                      <span>🤖</span> AI Resume Ranking (Incoming Candidates)
                    </h3>
                    <button
                      onClick={() => setShowAllApplicants(!showAllApplicants)}
                      className="text-xs text-slate-500 hover:text-slate-800 transition font-bold"
                    >
                      {showAllApplicants ? "Show Top 5" : "View Remaining Applicants"}
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-gray-150 text-gray-400 font-bold uppercase tracking-wider">
                          <th className="pb-3 pr-2">Rank</th>
                          <th className="pb-3 pr-2">Candidate</th>
                          <th className="pb-3 pr-2">Resume Score</th>
                          <th className="pb-3 pr-2">Job Match</th>
                          <th className="pb-3">Recommendation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedCandidates.map((c, index) => (
                          <tr
                            key={c.id}
                            onClick={() => setSelectedCandidate(c)}
                            className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition ${
                              selectedCandidate.id === c.id ? "bg-slate-50/80 font-bold" : ""
                            }`}
                          >
                            <td className="py-4 text-gray-400 font-mono pr-2">{index + 1}</td>
                            <td className="py-4 text-gray-800 pr-2">{c.name}</td>
                            <td className="py-4 text-emerald-600 font-mono pr-2">{c.resumeScore}%</td>
                            <td className="py-4 text-cyan-600 font-mono pr-2">{c.jobMatch}%</td>
                            <td className="py-4">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                c.recommendation === "Recommended" ? "bg-emerald-100 text-emerald-700" :
                                c.recommendation === "Strong Match" ? "bg-cyan-100 text-cyan-700" :
                                c.recommendation === "Good Match" ? "bg-purple-100 text-purple-700" :
                                c.recommendation === "Consider" ? "bg-amber-100 text-amber-700" :
                                "bg-rose-100 text-rose-700"
                              }`}>{c.recommendation}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Give Referral post form */}
                <form onSubmit={handleEmployeeSubmit} className="bg-white border border-gray-200 p-6 rounded-2xl shadow-md space-y-4 text-left">
                  <h3 className="font-bold text-gray-800 border-b border-gray-100 pb-2 flex items-center gap-2">
                    <FaUserPlus className="text-cyan-600" /> Share Referral Capacity
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="text-gray-500 font-bold">Company</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Meta"
                        value={newReferralForm.company}
                        onChange={(e) => setNewReferralForm({ ...newReferralForm, company: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-semibold text-gray-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-gray-500 font-bold">Role Profile</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. AI Researcher"
                        value={newReferralForm.role}
                        onChange={(e) => setNewReferralForm({ ...newReferralForm, role: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-semibold text-gray-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-gray-500 font-bold">Department</label>
                      <input
                        type="text"
                        placeholder="e.g. AI Infra"
                        value={newReferralForm.dept}
                        onChange={(e) => setNewReferralForm({ ...newReferralForm, dept: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-semibold text-gray-800"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="text-gray-500 font-bold">Location</label>
                      <input
                        type="text"
                        placeholder="e.g. Seattle, WA"
                        value={newReferralForm.loc}
                        onChange={(e) => setNewReferralForm({ ...newReferralForm, loc: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-semibold text-gray-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-gray-500 font-bold">Exp Required</label>
                      <input
                        type="text"
                        placeholder="e.g. 4+ years"
                        value={newReferralForm.expReq}
                        onChange={(e) => setNewReferralForm({ ...newReferralForm, expReq: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-semibold text-gray-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-gray-500 font-bold">Referral Limit</label>
                      <input
                        type="number"
                        min={1}
                        value={newReferralForm.capacity}
                        onChange={(e) => setNewReferralForm({ ...newReferralForm, capacity: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-mono font-semibold text-gray-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-gray-500 font-bold">Deadline</label>
                      <input
                        type="date"
                        value={newReferralForm.deadline}
                        onChange={(e) => setNewReferralForm({ ...newReferralForm, deadline: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-semibold text-gray-800"
                      />
                    </div>
                  </div>
                  <div className="space-y-1 text-xs">
                    <label className="text-gray-500 font-bold">Additional Notes</label>
                    <textarea
                      placeholder="Special requirements, interview format, or timeline details..."
                      rows={2}
                      value={newReferralForm.notes}
                      onChange={(e) => setNewReferralForm({ ...newReferralForm, notes: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-500 text-xs font-medium text-gray-700 resize-none leading-relaxed"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-black text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    Post Referral Opening <FaUserPlus />
                  </button>
                </form>

              </div>

              {/* Candidate Card (Right side 1 col) */}
              <div className="lg:col-span-1 space-y-6">
                
                {selectedCandidate && (
                  <div className="bg-white border border-gray-200 rounded-2xl shadow-md p-5 text-left space-y-4">
                    <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                      <div>
                        <h4 className="font-extrabold text-gray-800">{selectedCandidate.name}</h4>
                        <span className="text-[10px] text-gray-500 font-mono mt-0.5">{selectedCandidate.experience}</span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        selectedCandidate.recommendation === "Recommended" ? "bg-emerald-500/10 text-emerald-700" :
                        selectedCandidate.recommendation === "Consider" ? "bg-amber-500/10 text-amber-700" :
                        "bg-rose-500/10 text-rose-700"
                      }`}>{selectedCandidate.recommendation}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="bg-emerald-50/50 p-2 rounded-xl border border-emerald-100 flex flex-col justify-center">
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Resume Score</span>
                        <span className="text-xl font-bold text-emerald-600 font-mono mt-0.5">{selectedCandidate.resumeScore}%</span>
                      </div>
                      <div className="bg-cyan-50/50 p-2 rounded-xl border border-cyan-100 flex flex-col justify-center">
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Job Match</span>
                        <span className="text-xl font-bold text-cyan-600 font-mono mt-0.5">{selectedCandidate.jobMatch}%</span>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Education</span>
                        <p className="font-medium text-gray-700 mt-0.5">{selectedCandidate.education}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Core Skills</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedCandidate.skills.map((s, idx) => (
                            <span key={idx} className="bg-gray-100 text-gray-600 px-2 py-0.2 rounded text-[10px] border border-gray-150">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Projects</span>
                        <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-gray-600 font-medium">
                          {selectedCandidate.projects.map((p, idx) => (
                            <li key={idx}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                      <a href={selectedCandidate.portfolio} target="_blank" rel="noreferrer" className="flex-1 bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-600 py-2 rounded-lg text-[10px] font-bold text-center flex items-center justify-center gap-1">
                        Portfolio <FaExternalLinkAlt className="text-[9px]" />
                      </a>
                      <a href={selectedCandidate.github} target="_blank" rel="noreferrer" className="bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-600 px-3 py-2 rounded-lg text-xs flex items-center justify-center">
                        <FaGithub />
                      </a>
                      <a href={selectedCandidate.linkedin} target="_blank" rel="noreferrer" className="bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-600 px-3 py-2 rounded-lg text-xs flex items-center justify-center">
                        <FaLinkedin />
                      </a>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1.5">
                      <button
                        onClick={() => updateCandidateStatus(selectedCandidate.id, "Recommended")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-[10px] font-bold shadow-sm transition"
                      >
                        Recommend
                      </button>
                      <button
                        onClick={() => updateCandidateStatus(selectedCandidate.id, "Consider")}
                        className="bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg text-[10px] font-bold shadow-sm transition"
                      >
                        Consider
                      </button>
                      <button
                        onClick={() => updateCandidateStatus(selectedCandidate.id, "Rejected")}
                        className="bg-rose-600 hover:bg-rose-700 text-white py-2 rounded-lg text-[10px] font-bold shadow-sm transition"
                      >
                        Reject
                      </button>
                    </div>

                  </div>
                )}

                {/* Future Integration Architecture Note */}
                <div className="bg-slate-100/50 rounded-xl p-4 border border-dashed border-gray-300 text-left text-[10px] text-gray-400 font-medium space-y-1.5">
                  <p className="font-bold uppercase tracking-wider text-gray-500">Pipeline Pipeline Registry Config</p>
                  <p className="leading-relaxed">
                    Active System: Word Hashing Embedding Space Model (768-D). Registered placeholders for: 
                    <span className="font-bold"> Sentence Transformers (embeddings)</span>, 
                    <span className="font-bold"> ATS scoring parser engine</span>, 
                    <span className="font-bold"> ML Resume Ranking model</span>, 
                    <span className="font-bold"> Confidence model</span>, and 
                    <span className="font-bold"> Cheating Detection model</span>.
                  </p>
                </div>

              </div>

            </div>

          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
