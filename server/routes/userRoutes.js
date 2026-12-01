import express from "express";
import {
  deleteUser,
  getAllUsers,
  getFavorites,
  getUserBookings,
  updateFavorite,
} from "../controllers/userController.js";
import { protectAdmin, protectUser } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.get("/bookings", protectUser, getUserBookings);
userRouter.post("/update-favorite", protectUser, updateFavorite);
userRouter.get("/favorites", protectUser, getFavorites);
userRouter.get("/all-user", protectAdmin, getAllUsers);
userRouter.delete("/delete-user/:id", protectAdmin, deleteUser);

export default userRouter;
