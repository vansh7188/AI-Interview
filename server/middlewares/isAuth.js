import jwt from "jsonwebtoken"
import { initializeApp, getApps } from "firebase-admin/app"
import { getAuth } from "firebase-admin/auth"
import User from "../models/user.model.js"

if (!getApps().length) {
    initializeApp({
        projectId: "aiinterview-c1c96"
    })
}

const isAuth = async (req,res,next) => {
    try {
        let authHeader = req.headers.authorization
        let token = null
        let isFirebase = false

        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1]
            isFirebase = true
        } else {
            token = req.cookies.token
        }

        if(!token){
            console.log("Authorization header received: None")
            console.log("Token length: 0")
            console.log("Decoded uid: N/A")
            console.log("Exact reason HTTP 400 is returned: No token provided in cookies or Authorization header")
            return res.status(400).json({message:"user does not have a token"})
        }

        if (isFirebase) {
            console.log("Authorization header received:", authHeader)
            console.log("Token length:", token.length)
            try {
                const decodedToken = await getAuth().verifyIdToken(token)
                console.log("Decoded uid:", decodedToken.uid)
                
                let user = await User.findOne({ email: decodedToken.email })
                if (!user) {
                    user = await User.create({
                        name: decodedToken.name || decodedToken.email.split("@")[0],
                        email: decodedToken.email
                    })
                }
                req.userId = user._id
                return next()
            } catch (error) {
                console.log("Decoded uid: N/A")
                console.log("Exact reason HTTP 400 is returned: Firebase verifyIdToken failed: " + error.message)
                return res.status(400).json({message:`user does not have a valid token: ${error.message}`})
            }
        } else {
            console.log("Authorization header received: Cookie Fallback")
            console.log("Token length:", token.length)
            try {
                const verifyToken = jwt.verify(token , process.env.JWT_SECRET)
                if(!verifyToken){
                    console.log("Decoded uid: N/A")
                    console.log("Exact reason HTTP 400 is returned: Invalid JWT cookie signature")
                    return res.status(400).json({message:"user does not have a valid token"})
                }
                console.log("Decoded uid (Mongo ID):", verifyToken.userId)
                req.userId = verifyToken.userId
                return next()
            } catch (error) {
                console.log("Decoded uid: N/A")
                console.log("Exact reason HTTP 400 is returned: JWT verification failed: " + error.message)
                return res.status(400).json({message:`user does not have a valid token: ${error.message}`})
            }
        }

    } catch (error) {
        console.error(error)
        return res.status(500).json({message:`isAuth error ${error.message}`})
    }
}

export default isAuth