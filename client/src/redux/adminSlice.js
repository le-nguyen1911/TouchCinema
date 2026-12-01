import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import toast from "react-hot-toast";
import { deleteShow, updateShow } from "./showSlice";
import { cancelBooking, updateBookingByAdmin } from "./bookingSlice";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

export const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

export const fetchIsAdmin = createAsyncThunk(
  "admin/fetchIsAdmin",
  async ({ getToken, location, navigate }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      if (!token) {
        if (location?.pathname?.startsWith("/admin")) {
          navigate("/");
        }
        return false;
      }

      const { data } = await axios.get("/api/admin/is-admin", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.isAdmin && location?.pathname?.startsWith("/admin")) {
        toast.error("Bạn không có quyền truy cập");
        navigate("/");
      }

      return Boolean(data.isAdmin);
    } catch (err) {
      if (location?.pathname?.startsWith("/admin")) {
        toast.error("Bạn không có quyền truy cập khu vực quản trị");
        navigate("/");
      }
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchDashboardData = createAsyncThunk(
  "admin/fetchDashboardData",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.get("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.success) {
        toast.error(data.message);
        return rejectWithValue(data.message);
      }

      return data.dashboardData;
    } catch (err) {
      toast.error("Lỗi tải Dashboard");
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchAdminAllShows = createAsyncThunk(
  "admin/fetchAdminAllShows",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.get("/api/admin/all-shows", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.success) {
        return rejectWithValue(data.message || "Không thể tải danh sách suất chiếu.");
      }

      return data.shows || [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchAdminAllBookings = createAsyncThunk(
  "admin/fetchAdminAllBookings",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.get("/api/admin/all-bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.success) {
        return rejectWithValue(data.message || "Không thể tải danh sách đặt vé.");
      }

      return data.bookings || [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    isAdmin: false,
    checkingAdmin: true,
    dashboardData: null,
    loadingDashboard: true,
    adminShows: [],
    loadingAdminShows: true,
    adminBookings: [],
    loadingAdminBookings: true,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIsAdmin.pending, (state) => {
        state.checkingAdmin = true;
      })
      .addCase(fetchIsAdmin.fulfilled, (state, action) => {
        state.checkingAdmin = false;
        state.isAdmin = action.payload;
      })
      .addCase(fetchIsAdmin.rejected, (state) => {
        state.checkingAdmin = false;
        state.isAdmin = false;
      })

      .addCase(fetchDashboardData.pending, (state) => {
        state.loadingDashboard = true;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.dashboardData = action.payload;
        state.loadingDashboard = false;
      })
      .addCase(fetchDashboardData.rejected, (state) => {
        state.loadingDashboard = false;
      })

      .addCase(fetchAdminAllShows.pending, (state) => {
        state.loadingAdminShows = true;
      })
      .addCase(fetchAdminAllShows.fulfilled, (state, action) => {
        state.adminShows = action.payload;
        state.loadingAdminShows = false;
      })
      .addCase(fetchAdminAllShows.rejected, (state) => {
        state.loadingAdminShows = false;
      })

      .addCase(fetchAdminAllBookings.pending, (state) => {
        state.loadingAdminBookings = true;
      })
      .addCase(fetchAdminAllBookings.fulfilled, (state, action) => {
        state.adminBookings = action.payload;
        state.loadingAdminBookings = false;
      })
      .addCase(fetchAdminAllBookings.rejected, (state) => {
        state.loadingAdminBookings = false;
      })

      .addCase(deleteShow.fulfilled, (state, action) => {
        state.adminShows = state.adminShows.filter(
          (show) => show._id !== action.payload
        );
        if (state.dashboardData?.activeShows) {
          state.dashboardData.activeShows = state.dashboardData.activeShows.filter(
            (show) => show._id !== action.payload
          );
        }
      })
      .addCase(updateShow.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated) return;
        state.adminShows = state.adminShows.map((s) =>
          s._id === updated._id ? { ...s, ...updated, movie: s.movie } : s
        );
        if (state.dashboardData?.activeShows) {
          state.dashboardData.activeShows = state.dashboardData.activeShows.map((s) =>
            s._id === updated._id ? { ...s, ...updated, movie: s.movie } : s
          );
        }
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.adminBookings = state.adminBookings.filter(
          (b) => b._id !== action.payload
        );
      })
      .addCase(updateBookingByAdmin.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated) return;
        state.adminBookings = state.adminBookings.map((b) =>
          b._id === updated._id
            ? { ...b, isPaid: updated.isPaid, bookedSeats: updated.bookedSeats, amount: updated.amount }
            : b
        );
      });
  },
});

export default adminSlice.reducer;
