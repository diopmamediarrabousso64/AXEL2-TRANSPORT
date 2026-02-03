import express from "express";
import PaymentController from "../controllers/payment.controller";

const router = express.Router();

router.post("/create-order", (req, res) =>
    PaymentController.createOrder(req, res)
);

export default router;
