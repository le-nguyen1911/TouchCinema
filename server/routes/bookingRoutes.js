import express from "express";
import {
  cancelBooking,
  createBooking,
  getOccupiedSeats,
  updateBookingByAdmin,
} from "../controllers/bookingController.js";
import { protectAdmin, protectUser } from "../middleware/auth.js";

const bookingRouter = express.Router();

bookingRouter.post("/create", protectUser, createBooking);
bookingRouter.get("/seats/:showId", getOccupiedSeats);
bookingRouter.delete("/cancel/:bookingId", protectUser, cancelBooking);
bookingRouter.put("/admin/update/:bookingId", protectAdmin, updateBookingByAdmin);

export default bookingRouter;
