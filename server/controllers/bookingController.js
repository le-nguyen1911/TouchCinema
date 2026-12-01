import mongoose from "mongoose";
import { clerkClient } from "@clerk/express";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import { getAuthUserId } from "../middleware/auth.js";

const VALID_SEAT_REGEX = /^[A-J](?:[1-9]|10)$/;
const MAX_SEATS_PER_BOOKING = 10;

const sanitizeSeats = (selectedSeats) => {
  if (!Array.isArray(selectedSeats)) return [];
  const unique = [...new Set(selectedSeats.map((s) => String(s).trim().toUpperCase()))];
  return unique;
};

export const createBooking = async (req, res) => {
  const userId = req.userId || getAuthUserId(req);
  if (!userId) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const { showId, selectedSeats } = req.body;
  if (!showId || !mongoose.Types.ObjectId.isValid(showId)) {
    return res.status(400).json({ success: false, message: "Suất chiếu không hợp lệ." });
  }

  const seats = sanitizeSeats(selectedSeats);
  if (seats.length === 0) {
    return res.status(400).json({ success: false, message: "Vui lòng chọn ít nhất 1 ghế." });
  }

  if (seats.length > MAX_SEATS_PER_BOOKING) {
    return res.status(400).json({
      success: false,
      message: `Chỉ được đặt tối đa ${MAX_SEATS_PER_BOOKING} ghế mỗi lần.`,
    });
  }

  if (seats.some((s) => !VALID_SEAT_REGEX.test(s))) {
    return res.status(400).json({ success: false, message: "Mã ghế không hợp lệ." });
  }

  let reservedOnShow = false;
  try {
    const existingShow = await Show.findById(showId);
    if (!existingShow) {
      return res.status(404).json({ success: false, message: "Suất chiếu không tồn tại." });
    }

    if (new Date(existingShow.showDateTime) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Suất chiếu đã bắt đầu hoặc đã kết thúc, không thể đặt vé.",
      });
    }

    // Atomic conditional update prevents race conditions when two users book the same seat concurrently.
    const seatConditions = seats.map((seat) => ({
      $or: [
        { [`occupiedSeats.${seat}`]: { $exists: false } },
        { [`occupiedSeats.${seat}`]: null },
      ],
    }));

    const setUpdate = {};
    seats.forEach((seat) => {
      setUpdate[`occupiedSeats.${seat}`] = userId;
    });

    const updatedShow = await Show.findOneAndUpdate(
      {
        _id: showId,
        showDateTime: { $gt: new Date() },
        $and: seatConditions,
      },
      { $set: setUpdate },
      { new: true }
    );

    if (!updatedShow) {
      return res.status(409).json({
        success: false,
        message: "Một hoặc nhiều ghế vừa có người đặt. Vui lòng chọn ghế khác.",
      });
    }

    reservedOnShow = true;

    const booking = await Booking.create({
      user: userId,
      show: showId,
      amount: updatedShow.showPrice * seats.length,
      bookedSeats: seats,
    });

    return res.status(201).json({
      success: true,
      message: "Đặt ghế thành công",
      booking,
    });
  } catch (error) {
    if (reservedOnShow) {
      try {
        const unsetUpdate = {};
        seats.forEach((seat) => {
          unsetUpdate[`occupiedSeats.${seat}`] = "";
        });
        await Show.findByIdAndUpdate(showId, { $unset: unsetUpdate });
      } catch (rollbackError) {
        console.error("Seat rollback failed:", rollbackError.message);
      }
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getOccupiedSeats = async (req, res) => {
  try {
    const { showId } = req.params;
    if (!showId || !mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ success: false, message: "Show ID không hợp lệ." });
    }

    const showData = await Show.findById(showId);
    if (!showData) {
      return res.status(404).json({ success: false, message: "Suất chiếu không tồn tại." });
    }

    const occupiedSeats = Object.keys(showData.occupiedSeats || {}).filter((seat) =>
      Boolean(showData.occupiedSeats[seat])
    );

    res.json({ success: true, occupiedSeats });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const userId = req.userId || getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { bookingId } = req.params;
    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: "Mã vé không hợp lệ." });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Không tìm thấy vé." });
    }

    if (booking.user !== userId) {
      let isPrivileged = false;
      try {
        const user = await clerkClient.users.getUser(userId);
        isPrivileged = ["admin", "staff"].includes(user?.privateMetadata?.role);
      } catch {
        isPrivileged = false;
      }

      if (!isPrivileged) {
        return res.status(403).json({
          success: false,
          message: "Bạn không có quyền hủy vé của người khác.",
        });
      }
    }

    if (booking.isPaid) {
      return res.status(400).json({
        success: false,
        message: "Vé đã thanh toán, không thể hủy.",
      });
    }

    if (Array.isArray(booking.bookedSeats) && booking.bookedSeats.length > 0) {
      const unsetUpdate = {};
      booking.bookedSeats.forEach((seat) => {
        unsetUpdate[`occupiedSeats.${seat}`] = "";
      });
      await Show.findByIdAndUpdate(booking.show, { $unset: unsetUpdate });
    }

    await Booking.findByIdAndDelete(bookingId);

    res.json({
      success: true,
      message: "Hủy vé thành công",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBookingByAdmin = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { selectedSeats, isPaid } = req.body;

    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: "Mã vé không hợp lệ." });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const showData = await Show.findById(booking.show);
    if (!showData) {
      return res.status(404).json({ success: false, message: "Show not found" });
    }

    // Only touch occupiedSeats when new seats are explicitly supplied.
    if (selectedSeats !== undefined) {
      const normalizedSeats = sanitizeSeats(selectedSeats);
      if (normalizedSeats.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Danh sách ghế không được để trống.",
        });
      }

      if (normalizedSeats.some((s) => !VALID_SEAT_REGEX.test(s))) {
        return res.status(400).json({ success: false, message: "Mã ghế không hợp lệ." });
      }

      const currentOccupied = showData.occupiedSeats || {};
      const ownSeats = new Set(booking.bookedSeats || []);
      const conflict = normalizedSeats.some(
        (seat) => Boolean(currentOccupied[seat]) && !ownSeats.has(seat)
      );

      if (conflict) {
        return res.status(409).json({
          success: false,
          message: "Ghế đã có người đặt",
        });
      }

      (booking.bookedSeats || []).forEach((seat) => {
        delete currentOccupied[seat];
      });
      normalizedSeats.forEach((seat) => {
        currentOccupied[seat] = booking.user;
      });

      showData.occupiedSeats = currentOccupied;
      showData.markModified("occupiedSeats");
      await showData.save();

      booking.bookedSeats = normalizedSeats;
      booking.amount = showData.showPrice * normalizedSeats.length;
    }

    if (typeof isPaid === "boolean") {
      booking.isPaid = isPaid;
    }

    await booking.save();

    res.json({
      success: true,
      message: "Admin cập nhật booking thành công",
      booking,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
