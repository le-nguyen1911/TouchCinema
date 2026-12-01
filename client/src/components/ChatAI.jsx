import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addUserMessage, sendChatMessage } from "../redux/chatAISlice";
import ReactMarkdown from "react-markdown";
import { useAuth } from "@clerk/react";
import { Bot, Send, X } from "lucide-react";

const ChatAI = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");

  const dispatch = useDispatch();
  const { getToken } = useAuth();
  const { messages, loading } = useSelector((state) => state.chatAI);

  const send = () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    dispatch(addUserMessage(trimmed));
    dispatch(sendChatMessage({ text: trimmed, getToken }));
    setInput("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-primary to-accent text-white font-medium text-sm shadow-[0_10px_30px_rgba(139,92,246,0.5)] hover:scale-105 transition cursor-pointer"
      >
        <Bot className="size-5" />
        <span className="hidden sm:inline">TouchCinema AI</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-96 h-[28rem] glass-panel rounded-2xl flex flex-col z-50 overflow-hidden animate-fadeIn">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Bot className="size-4 text-white" />
              </div>
              <div>
                <p className="font-semibold text-sm text-white">TouchCinema Assistant</p>
                <p className="text-[11px] text-slate-400">
                  Hỏi giờ chiếu, ghế trống, vé, phim hot...
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Đóng chat"
              onClick={() => setOpen(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-3.5 py-2.5 max-w-[82%] rounded-2xl whitespace-pre-line leading-relaxed ${
                    m.sender === "user"
                      ? "bg-gradient-to-r from-primary to-violet-600 text-white rounded-br-none shadow-md"
                      : "bg-white/10 text-slate-200 rounded-bl-none border border-white/10"
                  }`}
                >
                  {m.sender === "bot" ? (
                    <div className="prose prose-invert prose-sm max-w-none prose-p:my-1 prose-li:my-0">
                      <ReactMarkdown>{m.text}</ReactMarkdown>
                    </div>
                  ) : (
                    m.text
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-xs text-accent italic">Đang trả lời...</div>
            )}
          </div>

          <div className="p-3 border-t border-white/10 flex gap-2 bg-black/20">
            <input
              className="flex-1 px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl outline-none text-sm text-white placeholder-slate-400 focus:border-primary"
              placeholder="Nhập câu hỏi..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button
              type="button"
              onClick={send}
              disabled={loading}
              aria-label="Gửi tin nhắn"
              className="px-3.5 py-2 bg-gradient-to-r from-primary to-accent rounded-xl text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="size-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatAI;
