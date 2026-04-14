import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { dummyPurchase, getPaymentHistory } from "../controllers/payment.controller.js"



const paymentRouter = express.Router()

paymentRouter.post("/dummy" , isAuth , dummyPurchase )
paymentRouter.get("/history" , isAuth , getPaymentHistory )


export default paymentRouter