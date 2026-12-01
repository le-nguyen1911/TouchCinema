import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import Title from "../../components/admin/Title";
import dateFormat, { formatVietnamDateKey } from "../../lib/dateFormat";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminAllShows } from "../../redux/adminSlice";
import { deleteShow } from "../../redux/showSlice";
import { useAuth, useUser } from "@clerk/react";
import toast from "react-hot-toast";

const ListShows = () => {
  const CURRENCY = import.meta.env.VITE_CURRENCY || "₫";

  const dispatch = useDispatch();
  const { getToken } = useAuth();
  const { user } = useUser();

  const { adminShows, loadingAdminShows } = useSelector(
    (state) => state.admin
  );

  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    if (user) {
      dispatch(fetchAdminAllShows({ getToken }));
    }
  }, [user, dispatch, getToken]);

  const handleDelete = (showId) => {
    if (!confirm("Bạn chắc chắn muốn xóa suất chiếu này?")) return;
    dispatch(deleteShow({ getToken, showId })).then((res) => {
      if (res.meta.requestStatus === "fulfilled") {
        toast.success("Đã xóa suất chiếu!");
      } else {
        toast.error(res.payload || "Không thể xóa suất chiếu!");
      }
    });
  };

  const filteredShows = (adminShows || []).filter((item) => {
    if (!dateFilter) return true;
    return formatVietnamDateKey(item.showDateTime) === dateFilter;
  });

  if (loadingAdminShows) return <Loading />;

  return (
    <div>
      <Title text1="Danh sách" text2="suất chiếu" />

      <div className="flex flex-wrap items-center gap-3 mt-5">
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-sm text-white"
        />

        <button
          type="button"
          onClick={() => setDateFilter("")}
          className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-primary to-accent text-white rounded-full cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="glass-panel rounded-2xl mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-nowrap text-sm">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-left text-slate-300">
              <th className="p-3.5 font-semibold pl-5">Tên phim</th>
              <th className="p-3.5 font-semibold">Thời gian chiếu</th>
              <th className="p-3.5 font-semibold">Ghế đã giữ</th>
              <th className="p-3.5 font-semibold">Giá trị tạm tính</th>
              <th className="p-3.5 font-semibold text-center">Hành động</th>
            </tr>
          </thead>

          <tbody className="font-light text-slate-200">
            {filteredShows.length > 0 ? (
              filteredShows.map((item) => {
                const seatCount = Object.keys(item.occupiedSeats || {}).length;
                return (
                  <tr
                    key={item._id}
                    className="border-b border-white/5 hover:bg-white/[0.03]"
                  >
                    <td className="p-3.5 pl-5 font-medium text-white">
                      {item.movie?.title || "Phim không tồn tại"}
                    </td>
                    <td className="p-3.5">{dateFormat(item.showDateTime)}</td>
                    <td className="p-3.5">{seatCount}</td>
                    <td className="p-3.5 text-gold font-medium">
                      {(seatCount * Number(item.showPrice || 0)).toLocaleString("vi-VN")}{" "}
                      {CURRENCY}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 text-xs cursor-pointer"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="text-center p-8 text-slate-400">
                  Không có suất chiếu phù hợp
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListShows;
