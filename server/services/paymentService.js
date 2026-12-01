import mongoose from "mongoose";
import { VNPay } from "vnpay";
import { HashAlgorithm, VnpLocale } from "vnpay/enums";
import { dateFormat } from "vnpay/utils";
import { clerkClient } from "@clerk/express";

import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import User from "../models/User.js";
import { generateQrAndUpload } from "../utils/generateQrAndUpload.js";
import { sendMail } from "../utils/sendMail.js";
import removeVietnameseTones from "../utils/removeVietnameseTones.js";

export const createVnpInstance = () => {
  const tmnCode = process.env.VNPAY_TMN_CODE;
  const secureSecret = process.env.VNPAY_HASH_SECRET;

  if (!tmnCode || !secureSecret) {
    throw new Error("VNPAY_TMN_CODE or VNPAY_HASH_SECRET is not configured");
  }

  return new VNPay({
    tmnCode,
    secureSecret,
    vnpayHost: (process.env.VNPAY_HOST || "https://sandbox.vnpayment.vn").trim(),
    testMode: process.env.NODE_ENV !== "production",
    hashAlgorithm: HashAlgorithm.SHA512,
    enableLog: false,
  });
};

export const buildVnpayPaymentUrl = ({ booking, clientIp }) => {
  const vnpay = createVnpInstance();
  const returnUrl = process.env.VNPAY_RETURN_URL;
  if (!returnUrl) {
    throw new Error("VNPAY_RETURN_URL is not configured");
  }

  const orderInfo = removeVietnameseTones(`Thanh toan ve ${booking._id}`);

  return vnpay.buildPaymentUrl({
    vnp_Amount: Number(booking.amount),
    vnp_IpAddr: clientIp || "127.0.0.1",
    vnp_TxnRef: booking._id.toString(),
    vnp_OrderInfo: orderInfo,
    vnp_ReturnUrl: returnUrl,
    vnp_Locale: VnpLocale.VN,
    vnp_CreateDate: dateFormat(new Date()),
  });
};

const resolveCustomerEmail = async (userId) => {
  const dbUser = await User.findById(userId);
  if (dbUser?.email) return dbUser.email;

  try {
    const clerkUser = await clerkClient.users.getUser(userId);
    return clerkUser?.emailAddresses?.[0]?.emailAddress || null;
  } catch {
    return null;
  }
};

const sendTicketConfirmationEmail = async (email, booking, movie) => {
  if (!email || !booking?.qrCode || !movie) return;

  await sendMail({
    to: email,
    subject: "Vé xem phim TouchCinema",
    html: `
      <h2>Thanh toán thành công!</h2>
      <p><b>Phim:</b> ${movie.title}</p>
      <p><b>Mã vé:</b> ${booking._id}</p>
      <p><b>Ghế:</b> ${(booking.bookedSeats || []).join(", ")}</p>
      <p><b>Số tiền:</b> ${Number(booking.amount).toLocaleString("vi-VN")}₫</p>
      <p>Vui lòng xuất trình mã QR khi vào rạp:</p>
      <img src="${booking.qrCode}" alt="QR Ticket" style="width:220px" />
      <p>Chúc quý khách xem phim vui vẻ!</p>
    `,
  });
};

/**
 * Shared VNPay verification and idempotent booking confirmation for Return and IPN.
 */
export const verifyAndConfirmVnpayCallback = async (query, mode = "return") => {
  if (!query?.vnp_SecureHash || !query?.vnp_TxnRef || !query?.vnp_Amount) {
    return {
      ok: false,
      status: "invalid_params",
      rspCode: "97",
      message: "Fail checksum",
    };
  }

  const vnpay = createVnpInstance();
  let verify;
  try {
    verify =
      mode === "ipn"
        ? vnpay.verifyIpnCall(query)
        : vnpay.verifyReturnUrl(query);
  } catch {
    return {
      ok: false,
      status: "invalid_signature",
      rspCode: "97",
      message: "Fail checksum",
    };
  }

  if (!verify.isVerified) {
    return {
      ok: false,
      status: "invalid_signature",
      rspCode: "97",
      message: "Fail checksum",
    };
  }

  const bookingId = query?.vnp_TxnRef;
  if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
    return {
      ok: false,
      status: "not_found",
      rspCode: "01",
      message: "Order not found",
    };
  }

  const existingBooking = await Booking.findById(bookingId);
  if (!existingBooking) {
    return {
      ok: false,
      status: "not_found",
      rspCode: "01",
      message: "Order not found",
    };
  }

  if (Number(verify.vnp_Amount) !== Number(existingBooking.amount)) {
    return {
      ok: false,
      status: "invalid_amount",
      rspCode: "04",
      message: "Invalid amount",
    };
  }

  if (!verify.isSuccess || String(query?.vnp_ResponseCode) !== "00") {
    return {
      ok: false,
      status: "payment_failed",
      rspCode: "00",
      message: "Transaction failed",
    };
  }

  // Atomic transition ensures QR generation and confirmation email execute at most once.
  const claimedBooking = await Booking.findOneAndUpdate(
    { _id: bookingId, isPaid: false },
    { $set: { isPaid: true } },
    { new: true }
  );

  if (!claimedBooking) {
    return {
      ok: true,
      status: "already_paid",
      rspCode: "02",
      message: "Order already confirmed",
    };
  }

  try {
    if (!claimedBooking.qrCode) {
      const qrUrl = await generateQrAndUpload({
        ticketId: claimedBooking._id.toString(),
      });
      claimedBooking.qrCode = qrUrl;
      await claimedBooking.save();
    }

    const [email, show] = await Promise.all([
      resolveCustomerEmail(claimedBooking.user),
      Show.findById(claimedBooking.show).populate("movie"),
    ]);

    if (email && show?.movie) {
      await sendTicketConfirmationEmail(email, claimedBooking, show.movie);
    }
  } catch (postConfirmError) {
    console.error("Post-payment QR/Email error:", postConfirmError.message);
  }

  return {
    ok: true,
    status: "success",
    rspCode: "00",
    message: "Confirm Success",
  };
};
