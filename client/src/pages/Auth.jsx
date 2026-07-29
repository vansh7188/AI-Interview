import React from 'react'
import { BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { motion } from "motion/react"
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useDispatch, useSelector } from 'react-redux';
import { setUserData } from '../redux/userSlice';
import { useNavigate } from 'react-router-dom';
function Auth({isModel = false}) {
    const dispatch = useDispatch()
    const { userData } = useSelector((state) => state.user)
    const navigate = useNavigate()
    const [loading, setLoading] = React.useState(false)

    React.useEffect(() => {
        if (userData && !isModel) {
            navigate('/')
        }
    }, [userData, isModel, navigate])

    React.useEffect(() => {
        const handleRedirectResult = async () => {
            try {
                setLoading(true);
                const response = await getRedirectResult(auth);
                if (response) {
                    let User = response.user;
                    let name = User.displayName || User.email.split("@")[0];
                    let email = User.email;
                    const result = await axios.post(ServerUrl + "/api/auth/google" , {name , email} , {withCredentials:true});
                    dispatch(setUserData(result.data));
                }
            } catch (error) {
                console.error("Firebase redirect result error:", error);
            } finally {
                setLoading(false);
            }
        };
        handleRedirectResult();
    }, [dispatch]);

    const handleGoogleAuth = async () => {
        setLoading(true);
        let popupResolved = false;

        // Fallback to redirect if popup communication hangs (e.g. third-party cookies blocked)
        const timeoutId = setTimeout(async () => {
            if (!popupResolved) {
                console.warn("Popup login timed out, falling back to redirect...");
                try {
                    await signInWithRedirect(auth, provider);
                } catch (redirectError) {
                    console.error("Redirect login error:", redirectError);
                    dispatch(setUserData(null));
                    setLoading(false);
                }
            }
        }, 3500);

        try {
            const response = await signInWithPopup(auth, provider);
            popupResolved = true;
            clearTimeout(timeoutId);
            
            let User = response.user;
            let name = User.displayName || User.email.split("@")[0];
            let email = User.email;
            const result = await axios.post(ServerUrl + "/api/auth/google" , {name , email} , {withCredentials:true});
            dispatch(setUserData(result.data));
        } catch (error) {
            clearTimeout(timeoutId);
            if (!popupResolved) {
                console.warn("Popup blocked or failed, falling back to redirect:", error);
                try {
                    await signInWithRedirect(auth, provider);
                } catch (redirectError) {
                    console.error("Redirect login error:", redirectError);
                    dispatch(setUserData(null));
                    setLoading(false);
                }
            }
        } finally {
            if (popupResolved) {
                setLoading(false);
            }
        }
    }
  return (
    <div className={`
      w-full 
      ${isModel ? "py-4" : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20"}
    `}>
        <motion.div 
        initial={{opacity:0 , y:-40}} 
        animate={{opacity:1 , y:0}} 
        transition={{duration:1.05}}
        className={`
        w-full 
        ${isModel ? "max-w-md p-8 rounded-3xl" : "max-w-lg p-12 rounded-[32px]"}
        bg-white shadow-2xl border border-gray-200
      `}>
            <div className='flex items-center justify-center gap-3 mb-6'>
                <div className='bg-black text-white p-2 rounded-lg'>
                    <BsRobot size={18}/>

                </div>
                <h2 className='font-semibold text-lg'>InterviewIQ.AI</h2>
            </div>

            <h1 className='text-2xl md:text-3xl font-semibold text-center leading-snug mb-4'>
                Continue with
                <span className='bg-green-100 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2'>
                    <IoSparkles size={16}/>
                    AI Smart Interview

                </span>
            </h1>

            <p className='text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8'>
                Sign in to start AI-powered mock interviews,
        track your progress, and unlock detailed performance insights.
            </p>


            <motion.button 
            disabled={loading}
            onClick={handleGoogleAuth}
            whileHover={{opacity:0.9 , scale:1.03}}
            whileTap={{opacity:1 , scale:0.98}}
            className={`w-full flex items-center justify-center gap-3 py-3 rounded-full shadow-md ${loading ? 'bg-gray-700 cursor-not-allowed text-gray-300' : 'bg-black text-white'}`}>
                {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <FcGoogle size={20}/>
                )}
                {loading ? "Authenticating..." : "Continue with Google"}
            </motion.button>
        </motion.div>

      
    </div>
  )
}

export default Auth
