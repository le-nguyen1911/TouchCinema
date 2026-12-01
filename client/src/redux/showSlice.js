import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import toast from "react-hot-toast";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

export const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

export const fetchNowPlayingMovies = createAsyncThunk(
  "show/fetchNowPlayingMovies",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.get("/api/show/now-playing", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) return data.movies || [];
      return rejectWithValue(data.message || "Không thể tải danh sách phim.");
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Không thể tải danh sách phim."
      );
    }
  }
);

export const fetchShows = createAsyncThunk(
  "show/fetchShows",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/api/show/all");
      if (data.success) return data.shows || [];
      return rejectWithValue(data.message || "Không thể tải danh sách phim.");
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Không thể tải danh sách phim."
      );
    }
  }
);

export const addShow = createAsyncThunk(
  "show/addShow",
  async (
    { getToken, movieId, dateTimeSelection, showPrice },
    { rejectWithValue }
  ) => {
    try {
      const token = await getToken();
      const showsInput = Object.entries(dateTimeSelection).map(
        ([date, times]) => ({
          date,
          time: times,
        })
      );

      const payload = {
        movieId,
        showsInput,
        showPrice: Number(showPrice),
      };

      const { data } = await axios.post("/api/show/add", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.success) {
        return rejectWithValue(data.message || "Thêm suất chiếu thất bại.");
      }

      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Thêm suất chiếu thất bại."
      );
    }
  }
);

export const fetchShowById = createAsyncThunk(
  "show/fetchShowById",
  async ({ id }, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/api/show/${id}`);
      if (data.success) return data;
      return rejectWithValue(data.message || "Không tìm thấy phim.");
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Không tìm thấy phim."
      );
    }
  }
);

export const fetchMovieTrailer = createAsyncThunk(
  "show/fetchMovieTrailer",
  async ({ movieId }) => {
    try {
      const { data } = await axios.get(`/api/show/${movieId}/trailer`);
      return data.trailerKey || null;
    } catch {
      return null;
    }
  }
);

export const updateShow = createAsyncThunk(
  "show/updateShow",
  async ({ getToken, showId, date, time, showPrice }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const payload = { date, time, showPrice };

      const { data } = await axios.put(`/api/show/${showId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) return data.show;
      return rejectWithValue(data.message || "Cập nhật suất chiếu thất bại.");
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Cập nhật suất chiếu thất bại."
      );
    }
  }
);

export const deleteShow = createAsyncThunk(
  "show/deleteShow",
  async ({ getToken, showId }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await axios.delete(`/api/show/${showId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) return showId;
      return rejectWithValue(data.message || "Xóa suất chiếu thất bại.");
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Xóa suất chiếu thất bại."
      );
    }
  }
);

const showSlice = createSlice({
  name: "show",
  initialState: {
    shows: [],
    loadingShows: false,
    nowPlayingMovies: [],
    loadingNowPlaying: false,
    nowPlayingError: null,
    addingShow: false,
    addShowResult: null,
    singleShow: null,
    loadingSingleShow: false,
    singleShowError: null,
    trailerKey: null,
  },
  reducers: {
    resetAddShow(state) {
      state.addShowResult = null;
      state.addingShow = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchShows.pending, (state) => {
        state.loadingShows = true;
      })
      .addCase(fetchShows.fulfilled, (state, action) => {
        state.loadingShows = false;
        state.shows = action.payload;
      })
      .addCase(fetchShows.rejected, (state) => {
        state.loadingShows = false;
        state.shows = [];
      })

      .addCase(fetchNowPlayingMovies.pending, (state) => {
        state.loadingNowPlaying = true;
        state.nowPlayingError = null;
      })
      .addCase(fetchNowPlayingMovies.fulfilled, (state, action) => {
        state.loadingNowPlaying = false;
        state.nowPlayingMovies = action.payload;
      })
      .addCase(fetchNowPlayingMovies.rejected, (state, action) => {
        state.loadingNowPlaying = false;
        state.nowPlayingError = action.payload || "Không thể tải danh sách phim.";
      })

      .addCase(addShow.pending, (state) => {
        state.addingShow = true;
      })
      .addCase(addShow.fulfilled, (state, action) => {
        state.addingShow = false;
        state.addShowResult = action.payload;
      })
      .addCase(addShow.rejected, (state, action) => {
        state.addingShow = false;
        state.addShowResult = { success: false, message: action.payload };
      })

      .addCase(fetchShowById.pending, (state) => {
        state.loadingSingleShow = true;
        state.singleShowError = null;
        state.singleShow = null;
        state.trailerKey = null;
      })
      .addCase(fetchShowById.fulfilled, (state, action) => {
        state.loadingSingleShow = false;
        state.singleShow = action.payload;
      })
      .addCase(fetchShowById.rejected, (state, action) => {
        state.loadingSingleShow = false;
        state.singleShow = null;
        state.singleShowError = action.payload || "Không tìm thấy phim.";
      })

      .addCase(fetchMovieTrailer.fulfilled, (state, action) => {
        state.trailerKey = action.payload;
      })

      .addCase(updateShow.fulfilled, () => {
        toast.success("Cập nhật suất chiếu thành công!");
      })
      .addCase(updateShow.rejected, (_state, action) => {
        toast.error(action.payload || "Cập nhật suất chiếu thất bại!");
      })

      .addCase(deleteShow.fulfilled, (state, action) => {
        if (state.singleShow?.dateTime) {
          const updatedDateTime = {};
          Object.entries(state.singleShow.dateTime).forEach(([date, slots]) => {
            const remaining = slots.filter((slot) => slot.showId !== action.payload);
            if (remaining.length > 0) {
              updatedDateTime[date] = remaining;
            }
          });
          state.singleShow.dateTime = updatedDateTime;
        }
      });
  },
});

export const { resetAddShow } = showSlice.actions;
export default showSlice.reducer;
