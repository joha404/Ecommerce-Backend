// routes/payment.js
import express from "express";
import { initiatePayment } from "../payment/initiatePayment.js";
import { handleSuccess, handleFail } from "../payment/paymentResponse.js";
import orderModel from "../models/orderModel.js";

const paymentRouter = express.Router();

paymentRouter.post("/initiate", initiatePayment);
paymentRouter.get("/success/:tran_id", async (req, res) => {
  try {
    const { tran_id } = req.params;
    console.log(tran_id);
    const order = await orderModel.findOne({ tranjectionId: tran_id });
    console.log(order);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!order.paidStatus) {
      order.paidStatus = true;
      order.status = "Approved";
      await order.save();
    }

    // Redirect to frontend route
    return res.redirect(`http://localhost:5173/api/payment/success/${tran_id}`);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

paymentRouter.get("/fail", handleFail);
paymentRouter.get("/cancel", handleFail);
paymentRouter.post("/ipn", (req, res) => {
  console.log("IPN received:", req.body);
  res.status(200).send("IPN acknowledged");
});

export default paymentRouter;
