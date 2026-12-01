import express from "express";
import {
  createPaymentVnpay,
  vnpayReturn,
  vnpayIPN,
} from "../controllers/vnpayController.js";
import { protectUser } from "../middleware/auth.js";

const router = express.Router();

router.post("/create", protectUser, createPaymentVnpay);
router.get("/vnpay-return", vnpayReturn);
router.get("/vnpay-ipn", vnpayIPN);

export default router;
