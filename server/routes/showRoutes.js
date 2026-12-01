import express from "express";
import {
  addShow,
  deleteShow,
  getMovieTrailer,
  getNowPlayingMovies,
  getShow,
  getShows,
  updateShow,
} from "../controllers/showController.js";
import { protectAdmin } from "../middleware/auth.js";

const showRouter = express.Router();

showRouter.get("/now-playing", protectAdmin, getNowPlayingMovies);
showRouter.post("/add", protectAdmin, addShow);
showRouter.get("/all", getShows);
showRouter.get("/:movieId/trailer", getMovieTrailer);
showRouter.get("/:movieId", getShow);
showRouter.put("/:id", protectAdmin, updateShow);
showRouter.delete("/:id", protectAdmin, deleteShow);

export default showRouter;
