import axios from "axios";
import Movie from "../models/Movie.js";
import Show from "../models/Show.js";

const TIMEZONE = "Asia/Ho_Chi_Minh";

const getTmdbConfig = () => ({
  baseUrl: (process.env.TMDB_BASE_URL || "https://api.themoviedb.org/3").replace(
    /\/+$/,
    ""
  ),
  token: process.env.TMDB_ACCESS_TOKEN,
});

const parseVietnamDateTime = (dateStr, timeStr) => {
  const cleanTime = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
  const hasOffset = /[Z+-]\d{2}:?\d{2}$/.test(cleanTime);
  const iso = hasOffset
    ? `${dateStr}T${cleanTime}`
    : `${dateStr}T${cleanTime}+07:00`;
  return new Date(iso);
};

const formatVietnamDate = (dateObj) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dateObj);

const formatVietnamTime = (dateObj) =>
  new Intl.DateTimeFormat("vi-VN", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(dateObj);

const fetchMovieDetailsFromTmdb = async (movieId) => {
  const { baseUrl, token } = getTmdbConfig();
  if (!token) {
    throw new Error("TMDB_ACCESS_TOKEN is not configured");
  }

  const headers = { Authorization: `Bearer ${token}` };
  const [movieDetailsResponse, movieCreditsResponse] = await Promise.all([
    axios.get(`${baseUrl}/movie/${movieId}?language=vi-VN`, { headers }),
    axios.get(`${baseUrl}/movie/${movieId}/credits?language=vi-VN`, { headers }),
  ]);

  const movieApiData = movieDetailsResponse.data;
  const movieCreditData = movieCreditsResponse.data;

  return {
    _id: String(movieId),
    title: movieApiData.title || movieApiData.original_title || "Untitled",
    overview: movieApiData.overview || "Đang cập nhật nội dung phim.",
    poster_path: movieApiData.poster_path || movieApiData.backdrop_path || "/placeholder.jpg",
    backdrop_path: movieApiData.backdrop_path || movieApiData.poster_path || "/placeholder.jpg",
    genres: Array.isArray(movieApiData.genres) ? movieApiData.genres : [],
    casts: Array.isArray(movieCreditData.cast) ? movieCreditData.cast : [],
    release_date: movieApiData.release_date || "2025-01-01",
    original_language: movieApiData.original_language || "en",
    tagline: movieApiData.tagline || "",
    vote_average: Number(movieApiData.vote_average || 0),
    runtime: Number(movieApiData.runtime || 120),
  };
};

export const getNowPlayingMovies = async (req, res) => {
  try {
    const { baseUrl, token } = getTmdbConfig();
    if (!token) {
      return res.status(500).json({
        success: false,
        message: "TMDB_ACCESS_TOKEN chưa được cấu hình",
      });
    }

    const { data } = await axios.get(
      `${baseUrl}/movie/now_playing?language=vi-VN&region=VN`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    res.json({ success: true, movies: data.results || [] });
  } catch (error) {
    console.error("getNowPlayingMovies error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addShow = async (req, res) => {
  try {
    const { movieId, showsInput, showPrice } = req.body;

    if (!movieId) {
      return res.status(400).json({ success: false, message: "Thiếu mã phim." });
    }

    const numericPrice = Number(showPrice);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ success: false, message: "Giá vé phải lớn hơn 0." });
    }

    if (!Array.isArray(showsInput) || showsInput.length === 0) {
      return res.status(400).json({ success: false, message: "Vui lòng chọn ít nhất 1 suất chiếu." });
    }

    let movie = await Movie.findById(String(movieId));
    if (!movie) {
      const movieDetails = await fetchMovieDetailsFromTmdb(movieId);
      movie = await Movie.create(movieDetails);
    }

    const showsToCreate = [];
    for (const show of showsInput) {
      const showDate = show?.date;
      const times = Array.isArray(show?.time) ? show.time : [];
      for (const time of times) {
        const dt = parseVietnamDateTime(showDate, time);
        if (isNaN(dt.getTime())) {
          return res.status(400).json({
            success: false,
            message: `Ngày giờ không hợp lệ: ${showDate} ${time}`,
          });
        }
        showsToCreate.push({
          movie: String(movieId),
          showDateTime: dt,
          showPrice: numericPrice,
          occupiedSeats: {},
        });
      }
    }

    if (showsToCreate.length === 0) {
      return res.status(400).json({ success: false, message: "Không có giờ chiếu hợp lệ." });
    }

    await Show.insertMany(showsToCreate);

    res.status(201).json({ success: true, message: "Thêm suất chiếu thành công." });
  } catch (error) {
    console.error("addShow error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getShows = async (req, res) => {
  try {
    const shows = await Show.find({
      showDateTime: { $gte: new Date() },
    })
      .populate("movie")
      .sort({ showDateTime: 1 });

    const movieMap = new Map();
    shows.forEach((show) => {
      if (show.movie && !movieMap.has(show.movie._id)) {
        movieMap.set(show.movie._id, show.movie);
      }
    });

    res.json({
      success: true,
      shows: Array.from(movieMap.values()),
    });
  } catch (error) {
    console.error("getShows error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getShow = async (req, res) => {
  try {
    const { movieId } = req.params;

    const shows = await Show.find({
      movie: movieId,
      showDateTime: { $gte: new Date() },
    }).sort({ showDateTime: 1 });

    let movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }

    const dateTime = {};
    shows.forEach((show) => {
      const date = formatVietnamDate(show.showDateTime);
      if (!dateTime[date]) {
        dateTime[date] = [];
      }

      dateTime[date].push({
        time: formatVietnamTime(show.showDateTime),
        showId: show._id,
        showPrice: show.showPrice,
      });
    });

    Object.keys(dateTime).forEach((date) => {
      dateTime[date].sort((a, b) => a.time.localeCompare(b.time));
    });

    res.json({
      success: true,
      movie,
      dateTime,
    });
  } catch (error) {
    console.error("getShow error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMovieTrailer = async (req, res) => {
  try {
    const { movieId } = req.params;
    const { baseUrl, token } = getTmdbConfig();
    if (!token) {
      return res.json({ success: true, trailerKey: null });
    }

    const headers = { Authorization: `Bearer ${token}` };
    const { data } = await axios.get(
      `${baseUrl}/movie/${movieId}/videos`,
      { headers }
    );
    const videos = Array.isArray(data.results) ? data.results : [];
    const trailer =
      videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
      videos.find((v) => v.site === "YouTube");

    res.json({ success: true, trailerKey: trailer?.key || null });
  } catch (error) {
    res.json({ success: true, trailerKey: null });
  }
};

export const updateShow = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, time, showPrice } = req.body;

    const show = await Show.findById(id);
    if (!show) {
      return res.status(404).json({ success: false, message: "Show not found" });
    }

    if (show.occupiedSeats && Object.keys(show.occupiedSeats).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Show này đã có người đặt vé, không thể chỉnh sửa.",
      });
    }

    if (showPrice !== undefined) {
      const numericPrice = Number(showPrice);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: "Giá vé phải lớn hơn 0.",
        });
      }
      show.showPrice = numericPrice;
    }

    if (date && time) {
      const newDate = parseVietnamDateTime(date, time);
      if (isNaN(newDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Ngày giờ không hợp lệ!",
        });
      }
      show.showDateTime = newDate;
    }

    await show.save();

    res.json({
      success: true,
      message: "Cập nhật suất chiếu thành công.",
      show,
    });
  } catch (error) {
    console.error("updateShow error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteShow = async (req, res) => {
  try {
    const { id } = req.params;

    const show = await Show.findById(id);
    if (!show) {
      return res.status(404).json({ success: false, message: "Show không tồn tại" });
    }

    if (show.occupiedSeats && Object.keys(show.occupiedSeats).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Show đã có người đặt vé, không thể xoá!",
      });
    }

    await show.deleteOne();

    res.json({ success: true, message: "Đã xoá suất chiếu thành công." });
  } catch (error) {
    console.error("deleteShow error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
