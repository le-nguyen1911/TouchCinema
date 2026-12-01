import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth, useClerk, useUser } from "@clerk/react";
import {
  cancelBooking,
  createVnpayPayment,
  fetchMyBookings,
} from "../redux/bookingSlice";
import Loading from "../components/Loading";
import BlurCircle from "../components/BlurCircle";
import timeFormat from "../lib/timeFormat";
import dateFormat from "../lib/dateFormat";
import { image_base_url } from "../redux/showSlice";
import toast from "react-hot-toast";
import { CheckCircle2, Clock, QrCode, Ticket, Trash2, X } from "lucide-react";

const MyBooking = () => {
  const CURRENCY = import.meta.env.VITE_CURRENCY || "₫";

  const { user, isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  const { myBookings, loading, cancellingBooking } = useSelector(
    (state) => state.booking
  );

  const [bookingToDelete, setBookingToDelete] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    if (isSignedIn && user) {
      dispatch(fetchMyBookings({ getToken }));
    }
  }, [isSignedIn, user, dispatch, getToken]);

  const handlePayment = async (bookingId) => {
    try {
      const paymentUrl = await dispatch(
        createVnpayPayment({ bookingId, getToken })
      ).unwrap();

      if (paymentUrl) {
        window.location.assign(paymentUrl);
      } else {
        toast.error("Không tạo được link thanh toán");
      }
    } catch (err) {
      toast.error(typeof err === "string" ? err : err?.message || "Thanh toán thất bại");
    }
  };

  const confirmCancel = async () => {
    try {
      await dispatch(
        cancelBooking({ bookingId: bookingToDelete, getToken })
      ).unwrap();
      toast.success("Hủy vé thành công!");
      setBookingToDelete(null);
    } catch (err) {
      toast.error(typeof err === "string" ? err : err?.message || "Hủy vé thất bại");
    }
  };

  if (!isSignedIn) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6">
        <div className="glass-panel p-10 rounded-3xl text-center max-w-md">
          <Ticket className="size-12 text-primary mx-auto mb-3" />
          <h1 className="text-xl font-bold text-white">Lịch sử đặt vé</h1>
          <p className="text-sm text-slate-400 mt-2 mb-6">
            Vui lòng đăng nhập để xem vé đã đặt và mã QR vào rạp.
          </p>
          <button
            type="button"
            onClick={() => openSignIn()}
            className="px-7 py-2.5 rounded-full bg-gradient-to-r from-primary to-accent text-white font-semibold cursor-pointer"
          >
            Đăng nhập ngay
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <Loading />;

  return (
    <div className="relative px-6 md:px-16 lg:px-28 pt-28 pb-24 min-h-[85vh]">
      <BlurCircle top="100px" left="-60px" color="purple" />
      <BlurCircle bottom="0" right="-60px" color="blue" />

      <div className="max-w-5xl mx-auto">
        <p className="text-xs uppercase tracking-[0.25em] text-accent font-semibold">
          My Cinema Tickets
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1 mb-8">
          Vé Xem Phim Của Tôi
        </h1>

        {myBookings.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <Ticket className="size-12 text-primary mx-auto mb-3 opacity-80" />
            <h2 className="text-lg font-semibold text-white">Bạn chưa có vé nào</h2>
            <p className="text-sm text-slate-400 mt-2">
              Hãy chọn một bộ phim yêu thích và đặt ghế ngay hôm nay!
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {myBookings.map((item) => {
              const movie = item.show?.movie;
              const posterUrl = movie?.poster_path
                ? `${image_base_url}${movie.poster_path}`
                : "";

              return (
                <div
                  key={item._id}
                  onClick={() => {
                    if (item.isPaid) {
                      setSelectedBooking(item);
                    } else {
                      toast("Vui lòng thanh toán để nhận mã QR vào rạp");
                    }
                  }}
                  className="glass-panel rounded-3xl overflow-hidden flex flex-col md:flex-row justify-between hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5">
                    <div className="sm:w-36 aspect-video sm:aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 shrink-0">
                      {posterUrl ? (
                        <img
                          src={posterUrl}
                          alt={movie?.title || "Movie"}
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="flex flex-col justify-between py-1">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          {item.isPaid ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-medium">
                              <CheckCircle2 className="size-3.5" />
                              Đã thanh toán
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-medium">
                              <Clock className="size-3.5" />
                              Chờ thanh toán
                            </span>
                          )}
                        </div>

                        <h2 className="text-lg sm:text-xl font-bold text-white">
                          {movie?.title || "Suất chiếu không còn tồn tại"}
                        </h2>
                        <p className="text-slate-400 text-xs mt-1">
                          {movie?.runtime ? timeFormat(movie.runtime) : ""}
                        </p>
                      </div>

                      <div className="mt-4 space-y-1 text-sm text-slate-300">
                        <p>
                          <span className="text-slate-400">Suất chiếu: </span>
                          {item.show?.showDateTime
                            ? dateFormat(item.show.showDateTime)
                            : "N/A"}
                        </p>
                        <p>
                          <span className="text-slate-400">Ghế ({item.bookedSeats?.length || 0}): </span>
                          <span className="text-accent font-semibold">
                            {(item.bookedSeats || []).join(", ")}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between md:items-end p-4 sm:p-5 border-t md:border-t-0 md:border-l border-dashed border-white/15 bg-white/[0.02] min-w-[220px]">
                    <div className="md:text-right">
                      <p className="text-xs text-slate-400">Tổng thanh toán</p>
                      <p className="text-2xl font-bold text-gold mt-0.5">
                        {Number(item.amount || 0).toLocaleString("vi-VN")} {CURRENCY}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 mt-4">
                      {item.isPaid ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBooking(item);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer"
                        >
                          <QrCode className="size-4 text-accent" />
                          <span>Mở vé QR</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePayment(item._id);
                            }}
                            className="px-4 py-2 rounded-full bg-gradient-to-r from-primary to-accent text-white text-xs font-semibold shadow-lg cursor-pointer"
                          >
                            Thanh toán VNPay
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setBookingToDelete(item._id);
                            }}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                            <span>Hủy</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QR Ticket Modal (Real Cinema Ticket Style) */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#131836] to-[#0a0d1e] border border-primary/40 shadow-[0_25px_70px_rgba(0,0,0,0.9)] overflow-hidden animate-fadeIn">
            <button
              type="button"
              aria-label="Đóng vé"
              onClick={() => setSelectedBooking(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="size-4" />
            </button>

            <div className="p-6 text-center border-b border-dashed border-white/20">
              <p className="text-xs uppercase tracking-[0.25em] text-accent font-semibold">
                TouchCinema Pass
              </p>
              <h2 className="text-xl font-bold text-white mt-1">
                {selectedBooking.show?.movie?.title || "Vé xem phim"}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {selectedBooking.show?.showDateTime
                  ? dateFormat(selectedBooking.show.showDateTime)
                  : ""}
              </p>
            </div>

            <div className="p-6 flex flex-col items-center">
              <div className="p-3 rounded-2xl bg-white shadow-inner mb-5">
                {selectedBooking.qrCode ? (
                  <img
                    src={selectedBooking.qrCode}
                    alt="QR Ticket"
                    className="size-48 object-contain"
                  />
                ) : (
                  <div className="size-48 flex items-center justify-center text-xs text-slate-600">
                    Đang cập nhật QR
                  </div>
                )}
              </div>

              <div className="w-full grid grid-cols-2 gap-3 text-sm bg-white/5 rounded-2xl p-4 border border-white/10">
                <div>
                  <p className="text-[11px] text-slate-400">Ghế</p>
                  <p className="font-semibold text-accent">
                    {(selectedBooking.bookedSeats || []).join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-400">Mã vé</p>
                  <p className="font-mono font-bold text-gold">
                    #{selectedBooking._id.slice(-6).toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {bookingToDelete && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm p-4">
          <div className="glass-panel p-6 rounded-3xl w-full max-w-sm text-center animate-fadeIn">
            <h2 className="text-lg font-bold text-white mb-2">
              Xác nhận hủy vé
            </h2>
            <p className="text-slate-300 text-sm mb-6">
              Bạn có chắc muốn hủy vé này không? Ghế đã chọn sẽ được giải phóng ngay lập tức.
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setBookingToDelete(null)}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-full text-sm font-medium cursor-pointer"
              >
                Giữ lại
              </button>

              <button
                type="button"
                disabled={cancellingBooking}
                onClick={confirmCancel}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-full text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {cancellingBooking ? "Đang hủy..." : "Xác nhận hủy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBooking;
