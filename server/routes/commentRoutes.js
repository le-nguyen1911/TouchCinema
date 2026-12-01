import express from "express";
import {
  addComment,
  getCommentsByMovie,
  deleteComment,
  getAllComments,
} from "../controllers/commentController.js";
import { protectAdmin, protectUser } from "../middleware/auth.js";

const commentRouter = express.Router();

commentRouter.get("/all", protectAdmin, getAllComments);
commentRouter.get("/:movieId", getCommentsByMovie);
commentRouter.post("/add", protectUser, addComment);
commentRouter.delete("/:id", protectUser, deleteComment);

export default commentRouter;
