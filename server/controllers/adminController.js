import Booking from "../models/Booking.js";
import Movie from "../models/Movie.js";
import Show from "../models/Show.js";
import User from "../models/User.js";
void Movie;

export const isAdmin = async (req, res) => {
  res.json({ success: true, isAdmin: true });
};

export const getDashboardData = async (req, res) => {
  try {
    const paidBookings = await Booking.find({ isPaid: true });

    const rawActiveShows = await Show.find({
      showDateTime: { $gte: new Date() },
    })
      .populate("movie")
      .sort({ showDateTime: 1 });

    const activeShows = rawActiveShows.filter((s) => Boolean(s.movie));

    const totalUser = await User.countDocuments();

    const totalBookings = paidBookings.reduce(
      (acc, b) => acc + (Array.isArray(b.bookedSeats) ? b.bookedSeats.length : 0),
      0
    );

    const totalRevenue = paidBookings.reduce(
      (acc, b) => acc + (Number(b.amount) || 0),
      0
    );

    const revenueByDate = await Booking.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Ho_Chi_Minh",
            },
          },
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: "$_id",
          revenue: 1,
        },
      },
    ]);

    const bookingsByDate = await Booking.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Ho_Chi_Minh",
            },
          },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: "$_id",
          total: 1,
        },
      },
    ]);

    const topMovies = await Booking.aggregate([
      { $match: { isPaid: true } },
      {
        $addFields: {
          showObjectId: {
            $convert: {
              input: "$show",
              to: "objectId",
              onError: null,
              onNull: null,
            },
          },
        },
      },
      { $match: { showObjectId: { $ne: null } } },
      {
        $lookup: {
          from: "shows",
          localField: "showObjectId",
          foreignField: "_id",
          as: "show",
        },
      },
      { $unwind: "$show" },
      {
        $group: {
          _id: "$show.movie",
          revenue: { $sum: "$amount" },
          tickets: {
            $sum: { $size: { $ifNull: ["$bookedSeats", []] } },
          },
        },
      },
      {
        $lookup: {
          from: "movies",
          localField: "_id",
          foreignField: "_id",
          as: "movie",
        },
      },
      { $unwind: "$movie" },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          movieTitle: "$movie.title",
          revenue: 1,
          tickets: 1,
        },
      },
    ]);

    res.json({
      success: true,
      dashboardData: {
        totalBookings,
        totalRevenue,
        activeShows,
        totalUser,
        revenueByDate,
        bookingsByDate,
        topMovies,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllShows = async (req, res) => {
  try {
    const shows = await Show.find({ showDateTime: { $gte: new Date() } })
      .populate("movie")
      .sort({ showDateTime: 1 });
    res.json({ success: true, shows: shows.filter((s) => Boolean(s.movie)) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate("user")
      .populate({
        path: "show",
        populate: { path: "movie" },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
