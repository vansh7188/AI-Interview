import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Auth from './pages/Auth'
import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice'
import InterviewPage from './pages/InterviewPage'
import InterviewHistory from './pages/InterviewHistory'
import Pricing from './pages/Pricing'
import InterviewReport from './pages/InterviewReport'
import CareerIntelligence from './pages/CareerIntelligence'
import ReferralHub from './pages/ReferralHub'

import { auth } from './utils/firebase'

export const ServerUrl = (import.meta.env.VITE_SERVER_URL || "https://ai-interview-backend-tbyr.onrender.com").replace(/\/$/, "")

function App() {

  const dispatch = useDispatch()
  useEffect(()=>{
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken()
          const result = await axios.get(ServerUrl + "/api/user/current-user", {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })
          dispatch(setUserData(result.data))
        } catch (error) {
          console.log(error)
          dispatch(setUserData(null))
        }
      } else {
        dispatch(setUserData(null))
      }
    })
    return () => unsubscribe()

  },[dispatch])
  return (
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/auth' element={<Auth/>}/>
      <Route path='/interview' element={<InterviewPage/>}/>
      <Route path='/history' element={<InterviewHistory/>}/>
      <Route path='/pricing' element={<Pricing/>}/>
      <Route path='/report/:id' element={<InterviewReport/>}/>
      <Route path='/career-intelligence' element={<CareerIntelligence/>}/>
      <Route path='/referral-hub' element={<ReferralHub/>}/>
    </Routes>
  )
}

export default App
