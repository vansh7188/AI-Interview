import mongoose from "mongoose";

const questionsSchema = new mongoose.Schema({
     question: String,
  difficulty: String,
  timeLimit: Number,
  answer: String,
  feedback: String,
  score: { type: Number, default: 0 },
  confidence: { type: Number, default: 0 },
communication: { type: Number, default: 0 },
correctness: { type: Number, default: 0 },
})


const interviewSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    role:{
        type:String,
        required:true
    },
    experience:{
        type:String,
        required:true
    },
    mode:{
        type:String,
        enum:["HR" ,"Technical"],
        required:true
    },
    resumeText:{
     type:String
    },
    questions:[questionsSchema],

    eyeContact: {
      percentage: Number,
      longestDistraction: Number,
      timeLookingAway: Number,
      quality: String
    },

    blink: {
      blinkCount: Number,
      blinkRate: Number,
      status: String
    },

    voiceAnalytics: {
      wpm: Number,
      totalWords: Number,
      speakingTime: Number,
      silenceTime: Number,
      longestPause: Number,
      numLongPauses: Number,
      fillerCount: Number,
      communicationScore: Number,
      fillerOccurrences: mongoose.Schema.Types.Mixed
    },

    faceMissing: { type: Number, default: 0 },
    tabSwitches: { type: Number, default: 0 },
    interviewIntegrity: {
      riskLevel: { type: String, default: "Low" },
      probability: { type: Number, default: 0 },
      confidence: { type: Number, default: 0 },
      prediction: { type: Number, default: 0 },
      integrityScore: { type: Number, default: 100 }
    },

    finalScore: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["Incompleted", "completed"],
      default: "Incompleted",
    }
},{timestamps:true})

const Interview = mongoose.model("Interview" , interviewSchema)


export default Interview