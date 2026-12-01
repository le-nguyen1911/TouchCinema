import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import toast from "react-hot-toast";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;
export const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

export const fetchFavoriteMovies = createAsyncThunk(
  "favorite/fetchFavoriteMovies",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      if (!token) return [];

      const { data } = await axios.get("/api/user/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) return data.movies || [];
      return rejectWithValue(data.message);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateFavoriteMovie = createAsyncThunk(
  "favorite/updateFavoriteMovie",
  async ({ getToken, movieId }, { rejectWithValue, dispatch }) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        "/api/user/update-favorite",
        { movieId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.success) {
        toast.success(data.message);
        dispatch(fetchFavoriteMovies({ getToken }));
        return data;
      }

      toast.error(data.message || "Không thể cập nhật yêu thích.");
      return rejectWithValue(data.message);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

const favoriteSlice = createSlice({
  name: "favorite",
  initialState: {
    favoriteMovies: [],
    loading: false,
  },
  reducers: {
    clearFavorites: (state) => {
      state.favoriteMovies = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavoriteMovies.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFavoriteMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.favoriteMovies = action.payload;
      })
      .addCase(fetchFavoriteMovies.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { clearFavorites } = favoriteSlice.actions;
export default favoriteSlice.reducer;
