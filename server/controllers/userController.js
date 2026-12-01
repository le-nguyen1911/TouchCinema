import { clerkClient } from "@clerk/express";
import Booking from "../models/Booking.js";
import Comment from "../models/Comment.js";
import Movie from "../models/Movie.js";
import Show from "../models/Show.js";
import User from "../models/User.js";
import { getAuthUserId } from "../middleware/auth.js";

export const getUserBookings = async (req, res) => {
  try {
    const user = req.userId || getAuthUserId(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const bookings = await Booking.find({ user })
      .populate({
        path: "show",
        populate: { path: "movie" },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateFavorite = async (req, res) => {
  try {
    const { movieId } = req.body;
    const userId = req.userId || getAuthUserId(req);

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    if (!movieId) {
      return res.status(400).json({ success: false, message: "Thiếu mã phim." });
    }

    const user = await clerkClient.users.getUser(userId);
    const currentFavorites = Array.isArray(user?.privateMetadata?.favorites)
      ? [...user.privateMetadata.favorites]
      : [];

    const movieIdStr = String(movieId);
    const exists = currentFavorites.some((item) => String(item) === movieIdStr);

    const updatedFavorites = exists
      ? currentFavorites.filter((item) => String(item) !== movieIdStr)
      : [...currentFavorites, movieIdStr];

    await clerkClient.users.updateUserMetadata(userId, {
      privateMetadata: {
        ...user.privateMetadata,
        favorites: updatedFavorites,
      },
    });

    res.json({
      success: true,
      message: exists
        ? "Đã xóa khỏi danh sách yêu thích."
        : "Đã thêm vào danh sách yêu thích.",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFavorites = async (req, res) => {
  try {
    const userId = req.userId || getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await clerkClient.users.getUser(userId);
    const favorites = Array.isArray(user?.privateMetadata?.favorites)
      ? user.privateMetadata.favorites
      : [];

    if (favorites.length === 0) {
      return res.json({ success: true, movies: [] });
    }

    const movies = await Movie.find({ _id: { $in: favorites } });
    res.json({ success: true, movies });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const users = await clerkClient.users.getUserList({
      limit: Number(limit),
      offset: Number(offset),
    });

    const userData = users.data.map((u) => ({
      id: u.id,
      email: u.emailAddresses?.[0]?.emailAddress || null,
      name: u.fullName || `${u.firstName || ""} ${u.lastName || ""}`.trim(),
      role: u.privateMetadata?.role || "user",
    }));

    res.json({
      success: true,
      total: users.totalCount,
      users: userData,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentAdminId = req.userId || getAuthUserId(req);

    if (id === currentAdminId) {
      return res.status(400).json({
        success: false,
        message: "Không thể tự xóa tài khoản quản trị đang đăng nhập.",
      });
    }

    // Release occupied seats held by this user's bookings before removing bookings.
    const userBookings = await Booking.find({ user: id });
    for (const booking of userBookings) {
      if (Array.isArray(booking.bookedSeats) && booking.bookedSeats.length > 0) {
        const unsetUpdate = {};
        booking.bookedSeats.forEach((seat) => {
          unsetUpdate[`occupiedSeats.${seat}`] = "";
        });
        await Show.findByIdAndUpdate(booking.show, { $unset: unsetUpdate });
      }
    }

    await Promise.all([
      Booking.deleteMany({ user: id }),
      Comment.deleteMany({ user: id }),
      User.findByIdAndDelete(id),
      clerkClient.users.deleteUser(id),
    ]);

    res.json({
      success: true,
      message: "Xóa người dùng thành công.",
    });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
