import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";

export const dummyPurchase = async (req, res) => {
  try {
    const { planId, amount, credits } = req.body;

    if (!amount || !credits) {
      return res.status(400).json({ message: "Invalid plan data" });
    }

    const payment = await Payment.create({
      userId: req.userId,
      planId,
      amount,
      credits,
      status: "paid",
    });

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $inc: { credits } },
      { new: true }
    );

    return res.json({
      success: true,
      message: "Dummy purchase successful. Credits added.",
      user: updatedUser,
      payment,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Failed to process dummy purchase ${error.message || error}` });
  }
};

export const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select("_id planId amount status createdAt");

    return res.json({
      success: true,
      payments,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Failed to fetch payment history ${error.message || error}` });
  }
};