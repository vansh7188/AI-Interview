import express from "express"
import dotenv from "dotenv"
import connectDb from "./config/connectDb.js"
import cookieParser from "cookie-parser"
dotenv.config()
import cors from "cors"
import authRouter from "./routes/auth.route.js"
import userRouter from "./routes/user.route.js"
import interviewRouter from "./routes/interview.route.js"
import paymentRouter from "./routes/payment.route.js"

const app = express()

const defaultClientOrigins = ["https://ai-interview-kgpk.onrender.com"]
const allowedOrigins = (process.env.CLIENT_URL || defaultClientOrigins.join(","))
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true)

        const isLocalhost = /^http:\/\/localhost:\d+$/.test(origin)
        if (isLocalhost || allowedOrigins.includes(origin)) {
            return callback(null, true)
        }

        return callback(new Error("Not allowed by CORS"))
    },
    credentials:true
}))

app.use(express.json())
app.use(cookieParser())

app.get("/", (_req, res) => {
    res.status(200).json({
        ok: true,
        message: "AI Interview backend is running"
    })
})

app.get("/health", (_req, res) => {
    res.status(200).json({
        ok: true,
        uptime: process.uptime()
    })
})

app.use("/api/auth" , authRouter)
app.use("/api/user", userRouter)
app.use("/api/interview" , interviewRouter)
app.use("/api/payment" , paymentRouter)

const PORT = process.env.PORT || 6000
app.listen(PORT , ()=>{
    console.log(`Server running on port ${PORT}`)
    connectDb()
})
