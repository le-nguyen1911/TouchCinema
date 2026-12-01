import { clerkClient } from "@clerk/express";
import Comment from "../models/Comment.js";
import Booking from "../models/Booking.js";
import Movie from "../models/Movie.js";
import User from "../models/User.js";
import { getAuthUserId } from "../middleware/auth.js";
void Movie;
void User;

export const addComment = async (req, res) => {
  try {
    const { movieId, rating, comment } = req.body;
    const userId = req.userId || getAuthUserId(req);

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    if (!movieId) {
      return res.status(400).json({ success: false, message: "Thiếu mã phim." });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: "Đánh giá phải từ 1 đến 5 sao." });
    }

    const trimmedComment = typeof comment === "string" ? comment.trim() : "";
    if (!trimmedComment) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập nội dung bình luận." });
    }

    const bookings = await Booking.find({ user: userId }).populate("show");

    const hasPurchased = bookings.some(
      (b) => b.show?.movie?.toString() === String(movieId)
    );

    if (!hasPurchased) {
      return res.status(403).json({
        success: false,
        message: "Bạn cần đặt vé xem phim này trước khi đánh giá.",
      });
    }

    const newComment = await Comment.create({
      movie: String(movieId),
      user: userId,
      rating: numericRating,
      comment: trimmedComment,
    });

    const populatedComment = await Comment.findById(newComment._id).populate(
      "user",
      "name image"
    );

    res.status(201).json({
      success: true,
      message: "Thêm bình luận thành công",
      comment: populatedComment || newComment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCommentsByMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    const { star } = req.query;

    const filter = { movie: movieId };
    if (star) filter.rating = Number(star);

    const comments = await Comment.find(filter)
      .populate("user", "name image")
      .sort({ createdAt: -1 });

    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId || getAuthUserId(req);

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ success: false, message: "Comment không tồn tại" });
    }

    if (comment.user.toString() !== userId) {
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
          message: "Bạn không có quyền xóa bình luận này",
        });
      }
    }

    await comment.deleteOne();

    res.json({ success: true, message: "Xóa bình luận thành công" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate("user", "name image")
      .populate("movie", "title poster_path")
      .sort({ createdAt: -1 });

    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
