import express from "express";
import { detectIntent, getOpenAIClient } from "../services/intentService.js";
import {
  getMoviesByGenre,
  getPopularMovies,
  getRandomRecommendations,
} from "../services/movieService.js";
import { getAuthUserId } from "../middleware/auth.js";

import Show from "../models/Show.js";
import Movie from "../models/Movie.js";
import Booking from "../models/Booking.js";

const router = express.Router();
const TIMEZONE = "Asia/Ho_Chi_Minh";
const THEATER_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const SEATS_PER_ROW = 10;
const THEATER_TOTAL_SEATS = THEATER_ROWS.length * SEATS_PER_ROW;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function findMovieByName(name) {
  if (!name || typeof name !== "string") return null;
  const trimmed = name.trim();
  if (!trimmed) return null;
  return Movie.findOne({ title: new RegExp(escapeRegex(trimmed), "i") });
}

function safe(val, def = null) {
  return val !== undefined && val !== null ? val : def;
}

function getVietnamTodayRange() {
  const vnTodayStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return {
    start: new Date(`${vnTodayStr}T00:00:00+07:00`),
    end: new Date(`${vnTodayStr}T23:59:59.999+07:00`),
  };
}

function formatData(intent, data, extra = {}) {
  try {
    switch (intent) {
      case "SHOW_TODAY":
        return {
          type: "today_show",
          movies: safe(data, []).map((m) => ({
            id: m._id,
            title: m.title,
            rating: m.vote_average,
            genres: m.genres,
          })),
        };

      case "SHOWTIME":
        return {
          type: "showtime",
          movieName: extra.movieName,
          shows: safe(data, []).map((s) => ({
            id: s._id,
            utc: s.showDateTime,
            local: new Date(s.showDateTime).toLocaleString("vi-VN", {
              timeZone: TIMEZONE,
              hour: "2-digit",
              minute: "2-digit",
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            }),
            price: s.showPrice,
          })),
        };

      case "SEATS": {
        const occupied = Object.keys(safe(data?.occupiedSeats, {})).filter((k) =>
          Boolean(data?.occupiedSeats?.[k])
        );
        const totalSeats = Number(extra.totalSeats) || THEATER_TOTAL_SEATS;
        return {
          type: "seats",
          movieName: extra.movieName,
          totalSeats,
          occupiedSeats: occupied,
          availableSeats: Math.max(0, totalSeats - occupied.length),
          showDateTime: safe(data?.showDateTime, null),
        };
      }

      case "PAYMENT_PAID":
      case "PAYMENT_UNPAID":
        return {
          type: "bookings",
          status: intent === "PAYMENT_PAID" ? "paid" : "unpaid",
          bookings: safe(data, []).map((b) => ({
            id: b._id,
            movie: b?.show?.movie?.title,
            dateTime: b?.show?.showDateTime,
            seats: b.bookedSeats,
            amount: b.amount,
          })),
        };

      case "MOVIE_RATING":
      case "MOVIE_SUMMARY":
        return data
          ? {
              type: "movie",
              title: data.title,
              rating: data.vote_average,
              overview: data.overview,
              genres: data.genres,
              runtime: data.runtime,
            }
          : { type: "movie", found: false };

      case "MOVIE_RECOMMEND":
      case "POPULAR_MOVIE":
      case "BY_GENRE":
        return {
          type: "recommend",
          movies: safe(data, []).map((m) => ({
            id: m._id,
            title: m.title,
            rating: m.vote_average,
            genres: m.genres,
          })),
        };

      case "PAYMENT_GUIDE":
        return { type: "payment_guide" };

      case "NAVIGATE":
        return { type: "navigate", navTarget: extra.navTarget };

      default:
        return { type: "other" };
    }
  } catch (e) {
    console.log("FORMAT ERROR:", e.message);
    return { type: "other" };
  }
}

router.post("/ask", async (req, res) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message) {
      return res.status(400).json({ reply: "Vui lòng nhập câu hỏi của bạn." });
    }

    const client = getOpenAIClient();
    if (!client) {
      return res.json({
        reply: "Trợ lý AI hiện đang tạm bảo trì. Bạn vẫn có thể xem lịch chiếu và đặt vé trực tiếp trên hệ thống!",
      });
    }

    // Never trust userId from req.body; always derive from verified Clerk session.
    const authUserId = getAuthUserId(req);

    const intent = await detectIntent(message);
    if (intent.intent === "AI_DISABLED") {
      return res.json({
        reply: "Trợ lý AI hiện đang tạm bảo trì. Bạn vẫn có thể xem lịch chiếu và đặt vé trực tiếp trên hệ thống!",
      });
    }

    let formatted = null;

    switch (intent.intent) {
      case "SHOW_TODAY": {
        const { start, end } = getVietnamTodayRange();
        const shows = await Show.find({
          showDateTime: { $gte: start, $lte: end },
        });

        const ids = [...new Set(shows.map((s) => s.movie))];
        const movies = await Movie.find({ _id: { $in: ids } });

        formatted = formatData("SHOW_TODAY", movies);
        break;
      }

      case "SHOWTIME": {
        const movie = await findMovieByName(intent.movieName);
        if (!movie) {
          formatted = { type: "not_found" };
          break;
        }

        const shows = await Show.find({
          movie: movie._id,
          showDateTime: { $gte: new Date() },
        }).sort("showDateTime");

        formatted = formatData("SHOWTIME", shows, { movieName: movie.title });
        break;
      }

      case "SEATS": {
        const movie = await findMovieByName(intent.movieName);
        if (!movie) {
          formatted = { type: "not_found" };
          break;
        }

        const nextShow = await Show.findOne({
          movie: movie._id,
          showDateTime: { $gte: new Date() },
        }).sort("showDateTime");

        formatted = formatData("SEATS", nextShow, {
          movieName: movie.title,
          totalSeats: THEATER_TOTAL_SEATS,
        });
        break;
      }

      case "PAYMENT_PAID":
      case "PAYMENT_UNPAID": {
        if (!authUserId) {
          return res.json({
            reply: "Bạn vui lòng đăng nhập để kiểm tra thông tin vé và thanh toán của mình nhé!",
          });
        }

        const flag = intent.intent === "PAYMENT_PAID";
        const bookings = await Booking.find({
          user: authUserId,
          isPaid: flag,
        }).populate({
          path: "show",
          populate: { path: "movie" },
        });

        formatted = formatData(intent.intent, bookings);
        break;
      }

      case "MOVIE_RATING":
      case "MOVIE_SUMMARY": {
        const movie = await findMovieByName(intent.movieName);
        formatted = formatData(intent.intent, movie);
        break;
      }

      case "POPULAR_MOVIE": {
        const movies = await getPopularMovies(5);
        formatted = formatData(intent.intent, movies);
        break;
      }

      case "BY_GENRE": {
        const movies = await getMoviesByGenre(intent.genre, 8);
        formatted = formatData(intent.intent, movies);
        break;
      }

      case "MOVIE_RECOMMEND": {
        const movies = await getRandomRecommendations(5);
        formatted = formatData(intent.intent, movies);
        break;
      }

      case "PAYMENT_GUIDE":
        formatted = formatData("PAYMENT_GUIDE", null);
        break;

      case "NAVIGATE":
        formatted = formatData("NAVIGATE", null, {
          navTarget: intent.navTarget,
        });
        break;

      default:
        formatted = { type: "other" };
    }

    const aiReply = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
Bạn là trợ lý AI TouchCinema.

QUY TẮC:
- KHÔNG BAO GIỜ tự tạo giờ chiếu hoặc phim.
- Chỉ trả lời theo Data cung cấp.
- Dùng Markdown đẹp và emoji thân thiện.
- Với showtime: liệt kê giờ, ngày và giá vé.
- Với ghế: nêu số ghế đã đặt và số ghế còn lại.
- Với booking: trả lời rõ ràng từng vé.
`,
        },
        {
          role: "user",
          content: `Câu hỏi: ${message}\nData: ${JSON.stringify(formatted)}`,
        },
      ],
    });

    return res.json({
      reply:
        aiReply.choices[0]?.message?.content ||
        "Mình chưa có thông tin phù hợp cho câu hỏi này.",
    });
  } catch (err) {
    console.log("AI ERROR:", err.message);
    return res.status(500).json({
      reply: "Xin lỗi, hệ thống đang gặp lỗi kỹ thuật. Bạn thử lại sau nhé!",
    });
  }
});

export default router;
