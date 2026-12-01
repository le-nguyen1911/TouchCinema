import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;
export const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

const extractError = (err, fallback) =>
  err?.response?.data?.message ||
  (typeof err?.response?.data === "string" ? err.response.data : null) ||
  err?.message ||
  fallback;

export const fetchMyBookings = createAsyncThunk(
  "booking/fetchMyBookings",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.get("/api/user/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) return data.bookings || [];
      return rejectWithValue(data.message || "Không thể tải danh sách vé.");
    } catch (err) {
      return rejectWithValue(extractError(err, "Không thể tải danh sách vé."));
    }
  }
);

export const fetchOccupiedSeats = createAsyncThunk(
  "booking/fetchOccupiedSeats",
  async ({ showId }, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/api/booking/seats/${showId}`);
      if (data.success) return data.occupiedSeats || [];
      return rejectWithValue(data.message || "Không thể tải trạng thái ghế.");
    } catch (err) {
      return rejectWithValue(extractError(err, "Không thể tải trạng thái ghế."));
    }
  }
);

export const bookTickets = createAsyncThunk(
  "booking/bookTickets",
  async ({ getToken, showId, seats }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        "/api/booking/create",
        {
          showId,
          selectedSeats: seats,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.success) return data;
      return rejectWithValue(data.message || "Đặt ghế thất bại.");
    } catch (err) {
      return rejectWithValue(extractError(err, "Đặt ghế thất bại."));
    }
  }
);

export const createVnpayPayment = createAsyncThunk(
  "booking/createVnpayPayment",
  async ({ bookingId, getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        "/api/payment/create",
        { bookingId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) return data.paymentUrl;
      return rejectWithValue(data.message || "Không tạo được link thanh toán.");
    } catch (err) {
      return rejectWithValue(extractError(err, "Thanh toán thất bại."));
    }
  }
);

export const cancelBooking = createAsyncThunk(
  "booking/cancelBooking",
  async ({ bookingId, getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.delete(`/api/booking/cancel/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) return bookingId;
      return rejectWithValue(data.message || "Hủy vé thất bại.");
    } catch (err) {
      return rejectWithValue(extractError(err, "Hủy vé thất bại."));
    }
  }
);

export const updateBookingByAdmin = createAsyncThunk(
  "booking/updateBookingByAdmin",
  async (
    { bookingId, selectedSeats, isPaid, getToken },
    { rejectWithValue }
  ) => {
    try {
      const token = await getToken();
      const { data } = await axios.put(
        `/api/booking/admin/update/${bookingId}`,
        {
          ...(selectedSeats !== undefined ? { selectedSeats } : {}),
          ...(typeof isPaid === "boolean" ? { isPaid } : {}),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.success) return data.booking;
      return rejectWithValue(data.message || "Cập nhật thất bại.");
    } catch (err) {
      return rejectWithValue(extractError(err, "Cập nhật thất bại."));
    }
  }
);

const bookingSlice = createSlice({
  name: "booking",
  initialState: {
    myBookings: [],
    occupiedSeats: [],
    loading: false,
    seatLoading: false,
    bookingLoading: false,
    cancellingBooking: false,
    bookingSuccess: false,
    paymentUrl: null,
  },
  reducers: {
    clearOccupiedSeats: (state) => {
      state.occupiedSeats = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyBookings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.myBookings = action.payload;
        state.loading = false;
      })
      .addCase(fetchMyBookings.rejected, (state) => {
        state.loading = false;
      })

      .addCase(fetchOccupiedSeats.pending, (state) => {
        state.seatLoading = true;
      })
      .addCase(fetchOccupiedSeats.fulfilled, (state, action) => {
        state.occupiedSeats = action.payload;
        state.seatLoading = false;
      })
      .addCase(fetchOccupiedSeats.rejected, (state) => {
        state.seatLoading = false;
      })

      .addCase(bookTickets.pending, (state) => {
        state.bookingLoading = true;
        state.bookingSuccess = false;
      })
      .addCase(bookTickets.fulfilled, (state) => {
        state.bookingLoading = false;
        state.bookingSuccess = true;
      })
      .addCase(bookTickets.rejected, (state) => {
        state.bookingLoading = false;
        state.bookingSuccess = false;
      })

      .addCase(createVnpayPayment.fulfilled, (state, action) => {
        state.paymentUrl = action.payload;
      })

      .addCase(cancelBooking.pending, (state) => {
        state.cancellingBooking = true;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.cancellingBooking = false;
        state.myBookings = state.myBookings.filter(
          (b) => b._id !== action.payload
        );
      })
      .addCase(cancelBooking.rejected, (state) => {
        state.cancellingBooking = false;
      });
  },
});

export const { clearOccupiedSeats } = bookingSlice.actions;
export default bookingSlice.reducer;
