import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import Title from "../../components/admin/Title";
import dateFormat, { formatVietnamDateKey } from "../../lib/dateFormat";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminAllBookings } from "../../redux/adminSlice";
import { useAuth, useUser } from "@clerk/react";
import { cancelBooking, updateBookingByAdmin } from "../../redux/bookingSlice";
import toast from "react-hot-toast";

const ListBookings = () => {
  const CURRENCY = import.meta.env.VITE_CURRENCY || "₫";
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [bookingToDelete, setBookingToDelete] = useState(null);

  const dispatch = useDispatch();
  const { getToken } = useAuth();
  const { user } = useUser();
  const { adminBookings, loadingAdminBookings } = useSelector(
    (state) => state.admin
  );

  const confirmCancel = async () => {
    try {
      await dispatch(
        cancelBooking({ bookingId: bookingToDelete, getToken })
      ).unwrap();

      toast.success("Hủy vé thành công!");
      setBookingToDelete(null);
      dispatch(fetchAdminAllBookings({ getToken }));
    } catch (err) {
      toast.error(typeof err === "string" ? err : err?.message || "Hủy vé thất bại");
    }
  };

  const handleTogglePaid = async (bookingId, checked) => {
    try {
      await dispatch(
        updateBookingByAdmin({
          bookingId,
          isPaid: checked,
          getToken,
        })
      ).unwrap();

      dispatch(fetchAdminAllBookings({ getToken }));

      toast.success(
        checked ? "Đã đánh dấu thanh toán" : "Đã chuyển về chưa thanh toán"
      );
    } catch (err) {
      toast.error(
        typeof err === "string"
          ? err
          : err?.message || "Cập nhật thanh toán thất bại"
      );
    }
  };

  useEffect(() => {
    if (user) {
      dispatch(fetchAdminAllBookings({ getToken }));
    }
  }, [user, dispatch, getToken]);

  const filteredBookings = (adminBookings || []).filter((item) => {
    if (paymentFilter === "paid" && !item.isPaid) return false;
    if (paymentFilter === "unpaid" && item.isPaid) return false;

    if (dateFilter) {
      if (!item.show?.showDateTime) return false;
      if (formatVietnamDateKey(item.show.showDateTime) !== dateFilter) {
        return false;
      }
    }

    return true;
  });

  if (loadingAdminBookings) return <Loading />;

  return (
    <div>
      <Title text1="Danh sách" text2="đặt vé" />

      <div className="flex flex-wrap gap-3 mt-5 items-center">
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#0d1226] border border-white/15 text-sm text-white"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="paid">Đã thanh toán</option>
          <option value="unpaid">Chưa thanh toán</option>
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#0d1226] border border-white/15 text-sm text-white"
        />

        <button
          type="button"
          onClick={() => {
            setPaymentFilter("all");
            setDateFilter("");
          }}
          className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-primary to-accent text-white rounded-full cursor-pointer"
        >
          Reset lọc
        </button>
      </div>

      <div className="glass-panel rounded-2xl mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-nowrap text-sm">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-left text-slate-300">
              <th className="p-3.5 font-semibold pl-5">Tên người dùng</th>
              <th className="p-3.5 font-semibold">Tên phim</th>
              <th className="p-3.5 font-semibold">Giờ chiếu</th>
              <th className="p-3.5 font-semibold">Ghế ngồi</th>
              <th className="p-3.5 font-semibold">Giá tiền</th>
              <th className="p-3.5 font-semibold">Thanh toán</th>
              <th className="p-3.5 font-semibold text-center">Hành động</th>
            </tr>
          </thead>

          <tbody className="font-light text-slate-200">
            {filteredBookings.length > 0 ? (
              filteredBookings.map((item) => (
                <tr
                  key={item._id}
                  className="border-b border-white/5 hover:bg-white/[0.03]"
                >
                  <td className="p-3.5 pl-5">{item.user?.name || item.user || "Khách"}</td>
                  <td className="p-3.5 font-medium text-white">
                    {item.show?.movie?.title || "Suất chiếu đã xóa"}
                  </td>
                  <td className="p-3.5">
                    {item.show?.showDateTime
                      ? dateFormat(item.show.showDateTime)
                      : "N/A"}
                  </td>
                  <td className="p-3.5 text-accent">
                    {(item.bookedSeats || []).join(", ")}
                  </td>
                  <td className="p-3.5 text-gold font-medium">
                    {Number(item.amount || 0).toLocaleString("vi-VN")} {CURRENCY}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={item.isPaid ? "paid" : "unpaid"}
                      onChange={(e) =>
                        handleTogglePaid(item._id, e.target.value === "paid")
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border focus:outline-none cursor-pointer ${
                        item.isPaid
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                      }`}
                    >
                      <option value="paid" className="bg-[#0d1226] text-white">
                        Đã thanh toán
                      </option>
                      <option value="unpaid" className="bg-[#0d1226] text-white">
                        Chưa thanh toán
                      </option>
                    </select>
                  </td>

                  <td className="p-3.5 text-center">
                    {item.isPaid ? (
                      <span className="text-xs text-emerald-400">Hoàn tất</span>
                    ) : (
                      <button
                        type="button"
                        className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 text-xs cursor-pointer"
                        onClick={() => setBookingToDelete(item._id)}
                      >
                        Hủy vé
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center p-8 text-slate-400">
                  Không có dữ liệu đặt vé phù hợp
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {bookingToDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-6 rounded-3xl w-full max-w-sm text-center animate-fadeIn">
            <h2 className="text-lg font-bold text-white mb-2">
              Xác nhận hủy vé
            </h2>
            <p className="text-slate-300 text-sm mb-6">
              Bạn có chắc muốn hủy vé này không?
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setBookingToDelete(null)}
                className="px-5 py-2 bg-white/10 text-white rounded-full text-sm cursor-pointer"
              >
                Không
              </button>

              <button
                type="button"
                onClick={confirmCancel}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-full text-sm font-semibold cursor-pointer"
              >
                Hủy vé
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListBookings;
