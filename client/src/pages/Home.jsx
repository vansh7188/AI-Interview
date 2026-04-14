import React from 'react'
import Navbar from '../components/Navbar'
import { useSelector } from 'react-redux'
import { motion } from "motion/react";
import {
  BsRobot,
  BsMic,
  BsClock,
  BsBarChart,
  BsFileEarmarkText,
  BsStars,
  BsShieldCheck,
  BsArrowRight,
  BsLightningCharge,
  BsGraphUpArrow
} from "react-icons/bs";
import { HiSparkles } from "react-icons/hi";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AuthModel from '../components/AuthModel';
import hrImg from "../assets/HR.png";
import techImg from "../assets/tech.png";
import confidenceImg from "../assets/confi.png";
import creditImg from "../assets/credit.png";
import evalImg from "../assets/ai-ans.png";
import resumeImg from "../assets/resume.png";
import pdfImg from "../assets/pdf.png";
import analyticsImg from "../assets/history.png";
import Footer from '../components/Footer';

const stepItems = [
  {
    icon: <BsRobot size={22} />,
    step: "STEP 1",
    title: "Role and Experience Selection",
    desc: "AI adjusts interview depth and pace based on your selected role.",
    tag: "Adaptive"
  },
  {
    icon: <BsMic size={22} />,
    step: "STEP 2",
    title: "Smart Voice Interview",
    desc: "Dynamic follow-up questions are generated based on your response quality.",
    tag: "Real-time"
  },
  {
    icon: <BsClock size={22} />,
    step: "STEP 3",
    title: "Timer Based Simulation",
    desc: "Simulates interview pressure and decision speed with timed rounds.",
    tag: "Pressure-tested"
  }
];

const capabilityItems = [
  {
    image: evalImg,
    icon: <BsBarChart size={18} />,
    title: "AI Answer Evaluation",
    desc: "Scores communication, technical accuracy and confidence with contextual feedback.",
    label: "Analytics"
  },
  {
    image: resumeImg,
    icon: <BsFileEarmarkText size={18} />,
    title: "Resume Based Interview",
    desc: "Project-specific questions generated from your uploaded resume profile.",
    label: "Personalized"
  },
  {
    image: pdfImg,
    icon: <BsShieldCheck size={18} />,
    title: "Downloadable PDF Report",
    desc: "Professional report format with strengths, gaps and action points.",
    label: "Export Ready"
  },
  {
    image: analyticsImg,
    icon: <BsGraphUpArrow size={18} />,
    title: "History and Analytics",
    desc: "Track long-term growth with topic-level and performance-level trend analysis.",
    label: "Longitudinal"
  }
];

const modeItems = [
  {
    img: hrImg,
    title: "HR Interview Mode",
    desc: "Behavioral and communication-based evaluation with clarity scoring.",
    label: "Behavioral"
  },
  {
    img: techImg,
    title: "Technical Mode",
    desc: "Deep technical questioning based on selected role and experience.",
    label: "Technical"
  },
  {
    img: confidenceImg,
    title: "Confidence Detection",
    desc: "Voice and tone insights that help improve delivery and presence.",
    label: "Voice Insights"
  },
  {
    img: creditImg,
    title: "Credits System",
    desc: "Flexible credit model to unlock more advanced interview sessions.",
    label: "Flexible"
  }
];

function SectionHeader({ eyebrow, title, accent }) {
  return (
    <div className='mx-auto mb-12 max-w-3xl text-center'>
      <p className='mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600'>
        {eyebrow}
      </p>
      <h2 className='text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl'>
        {title} <span className='text-emerald-600'>{accent}</span>
      </h2>
    </div>
  );
}

function HomeCard({ children, className = '' }) {
  return (
    <div className={`rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-[0_18px_45px_rgba(15,23,42,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(15,23,42,0.12)] ${className}`}>
      {children}
    </div>
  );
}

function Home() {
  const { userData } = useSelector((state) => state.user)
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate()
  return (
    <div className='relative min-h-screen overflow-x-hidden bg-slate-50 flex flex-col'>
      <div className='pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-emerald-200/30 blur-3xl' />
      <div className='pointer-events-none absolute right-0 top-56 h-[28rem] w-[28rem] rounded-full bg-cyan-200/25 blur-3xl' />
      <div className='pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-amber-100/40 blur-3xl' />
      <Navbar />

      <div className='relative z-10 flex-1 pt-8 md:pt-12'>
        <section className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
          <div className='grid items-center gap-10 pb-20 pt-10 md:grid-cols-2 md:gap-12 md:pb-24'>
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className='mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm text-slate-600 shadow-sm backdrop-blur'>
                <HiSparkles size={15} className='text-emerald-600' />
                AI Powered Smart Interview Platform
              </div>

              <h1 className='max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl'>
                Practice interviews with{' '}
                <span className='bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent'>
                  AI Intelligence
                </span>
              </h1>

              <p className='mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg'>
                Role-based mock interviews with smart follow-ups, adaptive difficulty and real-time performance evaluation.
              </p>

              <div className='mt-9 flex flex-wrap items-center gap-3 sm:gap-4'>
                <motion.button
                  onClick={() => {
                    if (!userData) {
                      setShowAuth(true)
                      return;
                    }
                    navigate("/interview")
                  }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className='inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(5,150,105,0.3)] transition hover:shadow-[0_16px_35px_rgba(5,150,105,0.35)] sm:text-base'>
                  Start Interview <BsArrowRight />
                </motion.button>

                <motion.button
                  onClick={() => {
                    if (!userData) {
                      setShowAuth(true)
                      return;
                    }
                    navigate("/history")
                  }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className='rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-100 sm:text-base'>
                  View History
                </motion.button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className='relative'
            >
              <HomeCard className='relative overflow-hidden bg-gradient-to-br from-white to-emerald-50/60'>
                <div className='absolute right-4 top-4 rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700'>
                  Live AI Session
                </div>
                <p className='text-xs uppercase tracking-[0.2em] text-slate-500'>Interview Dashboard Preview</p>
                <h3 className='mt-2 text-2xl font-bold text-slate-900'>Performance Snapshot</h3>

                <div className='mt-6 space-y-4'>
                  <div className='rounded-2xl border border-slate-200 bg-white p-4'>
                    <div className='mb-2 flex items-center justify-between text-sm text-slate-500'>
                      <span>Confidence</span>
                      <span className='font-semibold text-emerald-600'>8.7 / 10</span>
                    </div>
                    <div className='h-2 rounded-full bg-slate-100'>
                      <div className='h-2 w-[87%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-500' />
                    </div>
                  </div>

                  <div className='rounded-2xl border border-slate-200 bg-white p-4'>
                    <div className='mb-2 flex items-center justify-between text-sm text-slate-500'>
                      <span>Communication</span>
                      <span className='font-semibold text-emerald-600'>8.2 / 10</span>
                    </div>
                    <div className='h-2 rounded-full bg-slate-100'>
                      <div className='h-2 w-[82%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-500' />
                    </div>
                  </div>
                </div>
              </HomeCard>

              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 4.8, ease: "easeInOut" }}
                className='absolute -left-4 top-14 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xl'
              >
                <p className='text-xs uppercase tracking-wide text-slate-500'>Session Insights</p>
                <p className='mt-1 text-sm font-semibold text-slate-900'>+24% Improvement</p>
              </motion.div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 5.6, ease: "easeInOut" }}
                className='absolute -bottom-5 right-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 shadow-xl'
              >
                <p className='text-xs uppercase tracking-wide text-emerald-700'>AI Coach</p>
                <p className='mt-1 text-sm font-semibold text-emerald-800'>3 Focus Areas Ready</p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section className='border-y border-slate-200/70 bg-gradient-to-b from-white to-slate-50 py-16 md:py-20'>
          <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
            <SectionHeader eyebrow='Interview Workflow' title='How It Works in' accent='Three Steps' />

            <div className='grid gap-6 md:grid-cols-3'>
              {stepItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.55, delay: index * 0.12 }}
                >
                  <HomeCard>
                    <div className='mb-5 inline-flex rounded-2xl bg-emerald-50 p-3 text-emerald-600'>
                      {item.icon}
                    </div>
                    <div className='mb-3 flex items-center justify-between'>
                      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600'>{item.step}</p>
                      <span className='rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600'>{item.tag}</span>
                    </div>
                    <h3 className='text-xl font-bold text-slate-900'>{item.title}</h3>
                    <p className='mt-3 text-sm leading-6 text-slate-600'>{item.desc}</p>
                  </HomeCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className='py-16 md:py-20'>
          <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
            <SectionHeader eyebrow='Core Platform' title='Advanced AI' accent='Capabilities' />

            <div className='grid gap-6 md:grid-cols-2'>
              {capabilityItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 34 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <HomeCard className='h-full'>
                    <div className='mb-5 flex items-center justify-between'>
                      <div className='inline-flex rounded-2xl bg-emerald-50 p-3 text-emerald-600'>
                        {item.icon}
                      </div>
                      <span className='rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600'>
                        {item.label}
                      </span>
                    </div>

                    <div className='grid items-center gap-6 sm:grid-cols-2'>
                      <div>
                        <h3 className='text-xl font-bold text-slate-900'>{item.title}</h3>
                        <p className='mt-3 text-sm leading-6 text-slate-600'>{item.desc}</p>
                      </div>
                      <div className='rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-3'>
                        <img src={item.image} alt={item.title} className='mx-auto h-36 w-full object-contain' />
                      </div>
                    </div>
                  </HomeCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className='border-t border-slate-200/70 bg-gradient-to-b from-white to-emerald-50/30 py-16 md:py-20'>
          <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
            <SectionHeader eyebrow='Practice Paths' title='Multiple Interview' accent='Modes' />

            <div className='grid gap-6 md:grid-cols-2'>
              {modeItems.map((mode, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 34 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.48, delay: index * 0.1 }}
                >
                  <HomeCard className='h-full'>
                    <div className='mb-4 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700'>
                      {mode.label}
                    </div>

                    <div className='flex items-center justify-between gap-4'>
                      <div className='max-w-xs'>
                        <h3 className='text-xl font-bold text-slate-900'>{mode.title}</h3>
                        <p className='mt-3 text-sm leading-6 text-slate-600'>{mode.desc}</p>
                      </div>
                      <div className='rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-3'>
                        <img src={mode.img} alt={mode.title} className='h-24 w-24 object-contain sm:h-28 sm:w-28' />
                      </div>
                    </div>
                  </HomeCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className='pb-16 pt-8 md:pb-20'>
          <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              className='rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-600 to-teal-500 px-7 py-10 text-center shadow-[0_20px_55px_rgba(5,150,105,0.32)] sm:px-10'
            >
              <p className='inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white'>
                <BsStars /> Built for serious interview prep
              </p>
              <h3 className='mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl'>
                Turn interview anxiety into confident execution
              </h3>
              <p className='mx-auto mt-4 max-w-2xl text-sm leading-6 text-emerald-50 sm:text-base'>
                Start with one session today and let InterviewIQ.AI guide your next role preparation with data-driven coaching.
              </p>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true)
                    return;
                  }
                  navigate('/interview')
                }}
                className='mx-auto mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-emerald-700 shadow-lg transition hover:bg-emerald-50 sm:text-base'
              >
                Start My Interview <BsLightningCharge />
              </motion.button>
            </motion.div>
          </div>
        </section>
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}

      <Footer />

    </div>
  )
}

export default Home
