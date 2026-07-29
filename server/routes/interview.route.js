import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { upload } from "../middlewares/multer.js"
import { analyzeResume, finishInterview, generateQuestion, getInterviewReport, getMyInterviews, submitAnswer } from "../controllers/interview.controller.js"




const interviewRouter = express.Router()

const handleMulterUpload = (req, res, next) => {
    upload.single("resume")(req, res, (err) => {
        if (err) {
            console.log("=== Multer Upload Error ===");
            console.log("Request Headers:", req.headers);
            console.log("Request Body:", req.body);
            console.log("Uploaded File Metadata: None (Multer error)");
            console.error("Multer error detail:", err);
            return res.status(400).json({ message: `File upload error: ${err.message}` });
        }
        next();
    });
};

interviewRouter.post("/resume",isAuth,handleMulterUpload,analyzeResume)
interviewRouter.post("/generate-questions",isAuth,generateQuestion)
interviewRouter.post("/submit-answer",isAuth,submitAnswer)
interviewRouter.post("/finish",isAuth,finishInterview)

interviewRouter.get("/get-interview",isAuth,getMyInterviews)
interviewRouter.get("/report/:id",isAuth,getInterviewReport)



export default interviewRouter