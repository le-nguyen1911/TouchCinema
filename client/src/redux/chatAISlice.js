import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const baseUrl = (import.meta.env.VITE_BASE_URL || "").replace(/\/+$/, "");

export const sendChatMessage = createAsyncThunk(
  "chatAI/sendChatMessage",
  async ({ text, getToken }, { rejectWithValue }) => {
    try {
      const headers = { "Content-Type": "application/json" };
      if (typeof getToken === "function") {
        const token = await getToken();
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
      }

      const res = await fetch(`${baseUrl}/api/ai/ask`, {
        method: "POST",
        headers,
        body: JSON.stringify({ message: text }),
      });

      if (!res.ok) {
        return rejectWithValue(`Lỗi máy chủ (${res.status})`);
      }

      const data = await res.json();
      return {
        sender: "bot",
        text: data?.reply || "Mình chưa có phản hồi cho câu hỏi này.",
      };
    } catch {
      return rejectWithValue("Server không phản hồi");
    }
  }
);

const chatAISlice = createSlice({
  name: "chatAI",
  initialState: {
    messages: [
      {
        sender: "bot",
        text: "Xin chào, mình là trợ lý TouchCinema. Bạn có thể hỏi giờ chiếu, ghế trống, đánh giá phim hoặc vé của bạn.",
      },
    ],
    loading: false,
    error: null,
  },
  reducers: {
    addUserMessage: (state, action) => {
      state.messages.push({
        sender: "user",
        text: action.payload,
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push(action.payload);
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Không thể kết nối máy chủ";
        state.messages.push({
          sender: "bot",
          text: "Xin lỗi, mình không thể trả lời ngay lúc này. Bạn vui lòng thử lại sau nhé!",
        });
      });
  },
});

export const { addUserMessage } = chatAISlice.actions;
export default chatAISlice.reducer;
