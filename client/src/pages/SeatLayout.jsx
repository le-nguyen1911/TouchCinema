import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import { ArrowRightIcon, ClockIcon, Crown, Sparkles } from "lucide-react";
import BlurCircle from "../components/BlurCircle";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { fetchShowById } from "../redux/showSlice";
import {
  bookTickets,
  clearOccupiedSeats,
  fetchOccupiedSeats,
} from "../redux/bookingSlice";
import { useAuth, useClerk, useUser } from "@clerk/react";

const GROUP_ROWS = [
  ["A", "B"],
  ["C", "D"],
  ["E", "F"],
  ["G", "H"],
  ["I", "J"],
];

const VIP_ROWS = new Set(["G", "H", "I", "J"]);

const SeatLayout = () => {
  const CURRENCY = import.meta.env.VITE_CURRENCY || "₫";
  const { id, date } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const { getToken } = useAuth();

  const { singleShow, loadingSingleShow, singleShowError } = useSelector(
    (state) => state.show
  );
  const { occupiedSeats, seatLoading, bookingLoading } = useSelector(
    (state) => state.booking
  );

  const [selectedSeat, setSelectedSeat] = useState([]);
  const [selectedTime, setSelectedTime] = useState(null);

  useEffect(() => {
    dispatch(fetchShowById({ id }));
    dispatch(clearOccupiedSeats());
  }, [id, dispatch]);

  useEffect(() => {
    if (selectedTime?.showId) {
      dispatch(fetchOccupiedSeats({ showId: selectedTime.showId }));
    }
  }, [selectedTime, dispatch]);

  const handleSelectTime = (item) => {
    setSelectedTime(item);
    setSelectedSeat([]);
  };

  if (loadingSingleShow) return <Loading />;

  if (singleShowError || !singleShow?.movie) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6">
        <div className="glass-panel p-8 rounded-3xl text-center max-w-md">
          <p className="text-lg font-semibold text-white">
            Không tìm thấy suất chiếu
          </p>
          <button
            type="button"
            onClick={() => navigate(`/movie/${id}`)}
            className="mt-4 px-6 py-2.5 rounded-full bg-gradient-to-r from-primary to-accent text-white text-sm font-semibold cursor-pointer"
          >
            Quay lại phim
          </button>
        </div>
      </div>
    );
  }

  const movie = singleShow.movie;
  const datetime = singleShow.dateTime;
  const occupied = occupiedSeats || [];
  const pricePerSeat = Number(selectedTime?.showPrice || 0);
  const totalAmount = pricePerSeat * selectedSeat.length;

  const handleSeatClick = (seatId) => {
    if (!selectedTime) {
      toast.error("Vui lòng chọn giờ chiếu trước!");
      return;
    }

    if (occupied.includes(seatId)) {
      toast.error("Ghế này đã được đặt!");
      return;
    }

    if (!selectedSeat.includes(seatId) && selectedSeat.length >= 10) {
      toast.error("Tối đa 10 ghế mỗi lần!");
      return;
    }

    setSelectedSeat((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  };

  const handleBooking = async () => {
    if (!isSignedIn) {
      toast.error("Vui lòng đăng nhập để đặt vé!");
      openSignIn();
      return;
    }
    if (!selectedTime) {
      toast.error("Vui lòng chọn giờ chiếu!");
      return;
    }
    if (selectedSeat.length === 0) {
      toast.error("Bạn chưa chọn ghế!");
      return;
    }

    const result = await dispatch(
      bookTickets({
        getToken,
        showId: selectedTime.showId,
        seats: selectedSeat,
      })
    );

    if (bookTickets.fulfilled.match(result)) {
      toast.success("Đặt ghế thành công! Vui lòng thanh toán để nhận vé QR.");
      navigate("/my-booking");
    } else {
      toast.error(result.payload || "Đặt ghế thất bại!");
      dispatch(fetchOccupiedSeats({ showId: selectedTime.showId }));
    }
  };

  const renderSeat = (row, count = 10) => {
    const isVip = VIP_ROWS.has(row);
    return (
      <div key={row} className="flex items-center gap-1.5 sm:gap-2">
        <span className="w-5 text-[11px] font-semibold text-slate-400 text-right">
          {row}
        </span>
        <div className="flex gap-1.5 sm:gap-2">
          {Array.from({ length: count }, (_, i) => {
            const seatId = `${row}${i + 1}`;
            const isSelected = selectedSeat.includes(seatId);
            const isOccupied = occupied.includes(seatId);

            return (
              <button
                key={seatId}
                type="button"
                onClick={() => handleSeatClick(seatId)}
                disabled={isOccupied || seatLoading}
                title={
                  isOccupied
                    ? `${seatId} (Đã đặt)`
                    : isVip
                    ? `${seatId} (VIP)`
                    : seatId
                }
                className={`
                  relative h-8 w-8 sm:h-9 sm:w-9 rounded-lg text-[11px] font-semibold
                  flex items-center justify-center transition-all duration-200 border
                  ${
                    isOccupied
                      ? "bg-slate-800/80 border-slate-700 text-slate-500 cursor-not-allowed opacity-60"
                      : isSelected
                      ? "bg-gradient-to-br from-primary to-accent border-white/60 text-white scale-110 seat-selected-glow cursor-pointer"
                      : isVip
                      ? "bg-gold/10 border-gold/45 text-gold hover:bg-gold/25 hover:-translate-y-0.5 cursor-pointer"
                      : "bg-white/5 border-primary/40 text-slate-200 hover:bg-primary/25 hover:border-accent hover:-translate-y-0.5 cursor-pointer"
                  }
                `}
              >
                {seatId}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative pt-28 pb-36 px-4 sm:px-6 md:px-12 lg:px-24 min-h-screen overflow-hidden">
      <BlurCircle top="40px" left="-60px" color="purple" />
      <BlurCircle bottom="80px" right="-60px" color="blue" />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Showtimes Sidebar */}
        <aside className="lg:w-64 shrink-0 glass-panel rounded-3xl p-6 h-max lg:sticky lg:top-28">
          <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
            {movie.title}
          </p>
          <h2 className="text-lg font-bold text-white mt-1">
            Suất chiếu ngày {date}
          </h2>

          <div className="mt-5 flex lg:flex-col flex-wrap gap-2.5">
            {datetime && datetime[date] && datetime[date].length > 0 ? (
              datetime[date].map((item) => {
                const active = selectedTime?.showId === item.showId;
                return (
                  <button
                    type="button"
                    key={item.showId}
                    onClick={() => handleSelectTime(item)}
                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl cursor-pointer transition-all border text-sm ${
                      active
                        ? "bg-gradient-to-r from-primary to-accent text-white border-transparent shadow-[0_0_20px_rgba(139,92,246,0.45)]"
                        : "bg-white/5 border-white/10 text-slate-300 hover:border-primary/40 hover:bg-primary/10"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <ClockIcon className="size-4" />
                      {item.time}
                    </span>
                    {item.showPrice ? (
                      <span className="text-xs opacity-90">
                        {Number(item.showPrice).toLocaleString("vi-VN")}
                        {CURRENCY}
                      </span>
                    ) : null}
                  </button>
                );
              })
            ) : (
              <p className="text-sm text-slate-400">
                Không có suất chiếu trong ngày này.
              </p>
            )}
          </div>
        </aside>

        {/* 3D Auditorium Seat Canvas */}
        <div className="flex-1 flex flex-col items-center">
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-accent mb-2">
              <Sparkles className="size-3.5 text-gold" />
              Phòng Chiếu 3D Dolby Atmos
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Chọn Chỗ Ngồi Của Bạn
            </h1>
          </div>

          {/* 3D Screen & Light Cone */}
          <div className="w-full max-w-2xl flex flex-col items-center mb-10">
            <div className="w-full h-5 rounded-full bg-gradient-to-r from-primary via-accent to-primary cinema-screen-3d" />
            <div className="w-full h-14 cinema-light-cone -mt-1 pointer-events-none" />
            <p className="text-xs tracking-[0.35em] uppercase text-slate-400 -mt-6">
              Màn Hình Chiếu
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mb-8 text-xs text-slate-300 glass-panel px-5 py-3 rounded-full">
            <span className="flex items-center gap-2">
              <span className="size-4 rounded bg-white/5 border border-primary/40" />
              Ghế thường
            </span>
            <span className="flex items-center gap-2">
              <span className="size-4 rounded bg-gold/15 border border-gold/50 inline-flex items-center justify-center">
                <Crown className="size-2.5 text-gold" />
              </span>
              Ghế VIP (G–J)
            </span>
            <span className="flex items-center gap-2">
              <span className="size-4 rounded bg-gradient-to-br from-primary to-accent shadow-[0_0_10px_rgba(139,92,246,0.7)]" />
              Đang chọn
            </span>
            <span className="flex items-center gap-2">
              <span className="size-4 rounded bg-slate-800 border border-slate-700 opacity-60" />
              Đã đặt
            </span>
          </div>

          {/* Seat Map with Horizontal Scroll Safety on Mobile */}
          <div className="w-full overflow-x-auto pb-4">
            <div className="min-w-[680px] flex flex-col items-center gap-6 px-2">
              {seatLoading ? (
                <p className="text-sm text-accent py-10">
                  Đang đồng bộ trạng thái ghế...
                </p>
              ) : (
                <>
                  <div className="flex justify-center gap-8">
                    {GROUP_ROWS[0].map((row) => renderSeat(row))}
                  </div>

                  <div className="grid grid-cols-2 gap-x-10 gap-y-4">
                    {GROUP_ROWS.slice(1).map((group, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-3">
                        {group.map((row) => renderSeat(row))}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Booking Summary Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 px-4 py-3.5 bg-[#070a17]/95 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div>
              <span className="text-slate-400">Ghế đã chọn ({selectedSeat.length}): </span>
              <span className="font-semibold text-white">
                {selectedSeat.length > 0 ? selectedSeat.join(", ") : "Chưa chọn"}
              </span>
            </div>
            <div className="h-4 w-px bg-white/15 hidden sm:block" />
            <div>
              <span className="text-slate-400">Tổng tiền: </span>
              <span className="text-lg font-bold text-gold">
                {totalAmount.toLocaleString("vi-VN")} {CURRENCY}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBooking}
            disabled={bookingLoading || selectedSeat.length === 0 || !selectedTime}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-primary to-accent text-white font-semibold shadow-[0_8px_25px_rgba(139,92,246,0.45)] transition hover:opacity-95 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{bookingLoading ? "Đang xử lý..." : "Xác nhận đặt ghế"}</span>
            <ArrowRightIcon strokeWidth={2.5} className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatLayout;
