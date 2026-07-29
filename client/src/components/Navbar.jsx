import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from "motion/react"
import { BsRobot, BsCoin } from "react-icons/bs";
import { HiOutlineLogout } from "react-icons/hi";
import { FaChevronRight, FaUserAstronaut } from "react-icons/fa";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ServerUrl } from '../App';
import { setUserData } from '../redux/userSlice';
import AuthModel from './AuthModel';

function Navbar() {
    const { userData } = useSelector((state) => state.user)
    const [showCreditPopup, setShowCreditPopup] = useState(false)
    const [showUserPopup, setShowUserPopup] = useState(false)
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [showAuth, setShowAuth] = useState(false);

    const handleLogout = async () => {
        try {
            await axios.get(ServerUrl + "/api/auth/logout" , {withCredentials:true})
            dispatch(setUserData(null))
            setShowCreditPopup(false)
            setShowUserPopup(false)
            navigate("/")

        } catch (error) {
            console.log(error)
        }
    }
  return (
        <div className='sticky top-0 z-40 px-4 pt-4 md:pt-5'>
            <motion.div
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className='mx-auto flex w-full max-w-6xl items-center justify-between rounded-2xl border border-white/60 bg-white/75 px-5 py-3 shadow-[0_14px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl md:px-7 md:py-3.5'
            >
                <button
                    onClick={() => navigate('/')}
                    className='group flex items-center gap-3 rounded-xl px-2 py-1 transition hover:bg-white/80'
                >
                    <div className='rounded-xl bg-gradient-to-br from-slate-900 to-emerald-700 p-2.5 text-white shadow'>
                        <BsRobot size={18} />
                    </div>
                    <div className='text-left'>
                        <p className='text-sm font-extrabold tracking-tight text-slate-900 md:text-base'>InterviewIQ.AI</p>
                        <p className='text-[11px] text-slate-500'>AI Interview Platform</p>
                    </div>
                </button>

                {/* Center navigation links */}
                <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
                    <button onClick={() => navigate('/career-intelligence')} className="hover:text-emerald-600 transition font-medium">Career Intelligence</button>
                    <button onClick={() => navigate('/referral-hub')} className="hover:text-emerald-600 transition font-medium">Referral Hub</button>
                </div>

                <div className='relative flex items-center gap-3 md:gap-4'>
                    <div className='relative'>
                        <button
                            onClick={() => {
                                if (!userData) {
                                    setShowAuth(true)
                                    return;
                                }
                                setShowCreditPopup(!showCreditPopup);
                                setShowUserPopup(false)
                            }}
                            className='group inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100'
                        >
                            <BsCoin size={16} />
                            {userData?.credits || 0}
                        </button>

                        {showCreditPopup && (
                            <div className='absolute right-0 mt-3 w-72 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl'>
                                <p className='text-sm text-slate-600'>Need more credits to continue interviews?</p>
                                <button
                                    onClick={() => navigate("/pricing")}
                                    className='mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-black'
                                >
                                    Buy more credits <FaChevronRight size={12} />
                                </button>
                            </div>
                        )}
                    </div>

                    <div className='relative'>
                        <button
                            onClick={() => {
                                if (!userData) {
                                    setShowAuth(true)
                                    return;
                                }
                                setShowUserPopup(!showUserPopup);
                                setShowCreditPopup(false)
                            }}
                            className='flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-700 text-sm font-bold text-white shadow transition hover:scale-105'
                        >
                            {userData ? userData?.name.slice(0, 1).toUpperCase() : <FaUserAstronaut size={14} />}
                        </button>

                        {showUserPopup && (
                            <div className='absolute right-0 mt-3 w-56 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl'>
                                <p className='text-sm font-semibold text-slate-900'>{userData?.name}</p>
                                <p className='mt-0.5 text-xs text-slate-500'>Account</p>

                                 <button
                                    onClick={() => { navigate("/career-intelligence"); setShowUserPopup(false); }}
                                    className='mt-3 w-full rounded-lg px-2 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 font-medium'
                                >
                                    Career Intelligence
                                </button>
                                <button
                                    onClick={() => { navigate("/referral-hub"); setShowUserPopup(false); }}
                                    className='mt-1 w-full rounded-lg px-2 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 font-medium'
                                >
                                    Referral Hub
                                </button>
                                <button
                                    onClick={() => { navigate("/history"); setShowUserPopup(false); }}
                                    className='mt-1 w-full rounded-lg px-2 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 font-medium'
                                >
                                    Interview History
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className='mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-rose-600 transition hover:bg-rose-50'
                                >
                                    <HiOutlineLogout size={16} />
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>

            {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
      
    </div>
  )
}

export default Navbar
