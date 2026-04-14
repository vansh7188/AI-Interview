import React from 'react'
import { BsRobot } from 'react-icons/bs'

function Footer() {
  return (
    <footer className='px-4 pb-8 pt-10 md:pt-14'>
      <div className='mx-auto w-full max-w-6xl rounded-3xl border border-slate-200 bg-white/90 px-6 py-10 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-sm md:px-10'>
        <div className='grid gap-10 md:grid-cols-5'>
          <div className='md:col-span-2'>
            <div className='mb-4 flex items-center gap-3'>
              <div className='rounded-xl bg-gradient-to-br from-slate-900 to-emerald-700 p-2.5 text-white'>
                <BsRobot size={16} />
              </div>
              <h2 className='text-lg font-extrabold tracking-tight text-slate-900'>InterviewIQ.AI</h2>
            </div>
            <p className='max-w-sm text-sm leading-6 text-slate-600'>
              AI-powered interview preparation platform designed to improve communication skills, technical depth and professional confidence.
            </p>
          </div>

          <div>
            <h3 className='mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500'>Product</h3>
            <ul className='space-y-2 text-sm text-slate-600'>
              <li className='transition hover:text-slate-900'>Pricing</li>
              <li className='transition hover:text-slate-900'>Interview Modes</li>
              <li className='transition hover:text-slate-900'>Analytics</li>
            </ul>
          </div>

          <div>
            <h3 className='mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500'>Features</h3>
            <ul className='space-y-2 text-sm text-slate-600'>
              <li className='transition hover:text-slate-900'>AI Evaluation</li>
              <li className='transition hover:text-slate-900'>Resume Analysis</li>
              <li className='transition hover:text-slate-900'>Progress Reports</li>
            </ul>
          </div>

          <div>
            <h3 className='mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500'>Company</h3>
            <ul className='space-y-2 text-sm text-slate-600'>
              <li className='transition hover:text-slate-900'>Contact</li>
              <li className='transition hover:text-slate-900'>Privacy</li>
              <li className='transition hover:text-slate-900'>Terms</li>
            </ul>
          </div>
        </div>

        <div className='mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500'>
          © {new Date().getFullYear()} InterviewIQ.AI. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
