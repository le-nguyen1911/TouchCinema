import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import { getAuthUserId } from "../middleware/auth.js";
import {
  buildVnpayPaymentUrl,
  verifyAndConfirmVnpayCallback,
} from "../services/paymentService.js";

const getClientBaseUrl = () =>
  (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");

export const createPaymentVnpay = async (req, res) => {
  try {
    const userId = req.userId || getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { bookingId } = req.body;
    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: "Mã vé không hợp lệ." });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Không tìm thấy vé." });
    }

    if (booking.user !== userId) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền thanh toán vé này.",
      });
    }

    if (booking.isPaid) {
      return res.status(400).json({
        success: false,
        message: "Vé này đã được thanh toán.",
      });
    }

    const forwarded = req.headers["x-forwarded-for"];
    const clientIp =
      (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
      req.ip ||
      "127.0.0.1";

    const paymentUrl = buildVnpayPaymentUrl({ booking, clientIp });

    return res.json({
      success: true,
      paymentUrl,
    });
  } catch (err) {
    console.error("Create VNPay Error:", err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const vnpayReturn = async (req, res) => {
  const clientBaseUrl = getClientBaseUrl();
  try {
    const result = await verifyAndConfirmVnpayCallback(req.query, "return");

    if (result.ok) {
      return res.redirect(`${clientBaseUrl}/payment-success`);
    }
    return res.redirect(`${clientBaseUrl}/payment-failed`);
  } catch (err) {
    console.error("VNPay Return Error:", err.message);
    return res.redirect(`${clientBaseUrl}/payment-failed`);
  }
};

export const vnpayIPN = async (req, res) => {
  try {
    const result = await verifyAndConfirmVnpayCallback(req.query, "ipn");
    return res.json({ RspCode: result.rspCode, Message: result.message });
  } catch (err) {
    console.error("VNPay IPN Error:", err.message);
    return res.json({ RspCode: "99", Message: "Unknown error" });
  }
};
