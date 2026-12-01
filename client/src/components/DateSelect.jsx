import { useRef, useState } from "react";
import BlurCircle from "./BlurCircle";
import { CalendarDays, ChevronLeftIcon, ChevronRightIcon, Ticket } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useClerk, useUser } from "@clerk/react";

const DateSelect = ({ datetime, id }) => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const { openSignIn } = useClerk();
  const listRef = useRef(null);

  const dates = Object.keys(datetime ?? {});

  const scrollDates = (offset) => {
    listRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  };

  const onBookhandler = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để chọn ghế!");
      openSignIn();
      return;
    }
    if (!selected) {
      toast.error("Vui lòng chọn ngày chiếu!");
      return;
    }
    navigate(`/movie/${id}/${selected}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="pt-16" id="dateSelect">
      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8 p-6 sm:p-8 glass-panel rounded-3xl overflow-hidden">
        <BlurCircle top="-100px" left="-100px" color="purple" />
        <BlurCircle bottom="-100px" right="-100px" color="blue" />

        <div className="w-full lg:w-auto">
          <div className="flex items-center gap-2 text-lg font-semibold text-white">
            <CalendarDays className="size-5 text-accent" />
            <span>Chọn ngày chiếu</span>
          </div>

          {dates.length === 0 ? (
            <p className="text-sm text-slate-400 mt-4">
              Hiện chưa có lịch chiếu mở bán cho phim này.
            </p>
          ) : (
            <div className="flex items-center gap-3 text-sm mt-5">
              <button
                type="button"
                aria-label="Ngày trước"
                onClick={() => scrollDates(-180)}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer shrink-0"
              >
                <ChevronLeftIcon className="size-5" />
              </button>

              <div
                ref={listRef}
                className="flex items-center gap-3 overflow-x-auto no-scrollbar max-w-full md:max-w-xl py-1"
              >
                {dates.map((date) => {
                  const d = new Date(`${date}T12:00:00+07:00`);
                  const isSelected = selected === date;

                  return (
                    <button
                      type="button"
                      onClick={() => setSelected(date)}
                      key={date}
                      className={`shrink-0 flex flex-col items-center justify-center w-16 h-16 rounded-2xl cursor-pointer transition-all duration-300 border ${
                        isSelected
                          ? "bg-gradient-to-br from-primary to-accent text-white border-transparent shadow-[0_0_24px_rgba(139,92,246,0.55)] -translate-y-0.5"
                          : "bg-white/5 border-white/15 text-slate-300 hover:border-primary/50 hover:bg-primary/15"
                      }`}
                    >
                      <span className="text-lg font-bold leading-none">
                        {d.getDate()}
                      </span>
                      <span className="text-[11px] mt-1 opacity-90">
                        {d.toLocaleDateString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                          month: "short",
                        })}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Ngày sau"
                onClick={() => scrollDates(180)}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer shrink-0"
              >
                <ChevronRightIcon className="size-5" />
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onBookhandler}
          disabled={dates.length === 0}
          className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white font-semibold shadow-[0_10px_30px_rgba(139,92,246,0.45)] transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Ticket className="size-5" />
          <span>Chọn ghế ngay</span>
        </button>
      </div>
    </div>
  );
};

export default DateSelect;
