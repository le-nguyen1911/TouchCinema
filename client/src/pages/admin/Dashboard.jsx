import {
  ChartLineIcon,
  CircleDollarSignIcon,
  PlayCircleIcon,
  UserIcon,
  StarIcon,
  PencilIcon,
  TrashIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { useDispatch, useSelector } from "react-redux";
import Loading from "../../components/Loading";
import Title from "../../components/admin/Title";
import BlurCircle from "../../components/BlurCircle";
import TiltCard from "../../components/TiltCard";
import dateFormat from "../../lib/dateFormat";
import {
  fetchAdminAllBookings,
  fetchDashboardData,
  image_base_url,
} from "../../redux/adminSlice";
import { fetchAllComments } from "../../redux/commentSlice";
import { useAuth, useUser } from "@clerk/react";
import { deleteShow, updateShow } from "../../redux/showSlice";
import toast from "react-hot-toast";

const Dashboard = () => {
  const CURRENCY = import.meta.env.VITE_CURRENCY || "₫";

  const dispatch = useDispatch();
  const { getToken } = useAuth();
  const { user } = useUser();

  const { dashboardData, loadingDashboard, adminBookings } = useSelector(
    (state) => state.admin
  );
  const { comments } = useSelector((state) => state.comments);

  const [selectedShow, setSelectedShow] = useState(null);
  const [editPrice, setEditPrice] = useState("");

  useEffect(() => {
    if (user) {
      dispatch(fetchDashboardData({ getToken }));
      dispatch(fetchAdminAllBookings({ getToken }));
      dispatch(fetchAllComments({ getToken }));
    }
  }, [user, dispatch, getToken]);

  if (loadingDashboard || !dashboardData) return <Loading />;

  const activeShows = (dashboardData.activeShows || []).filter((s) =>
    Boolean(s?.movie)
  );
  const uniqueMoviesCount = new Set(activeShows.map((s) => s.movie._id)).size;

  const dashboardCards = [
    {
      title: "Tổng vé đã đặt",
      value: dashboardData.totalBookings ?? 0,
      icon: ChartLineIcon,
      accent: "from-violet-500/20 to-indigo-500/5",
    },
    {
      title: "Tổng Doanh thu",
      value: `${Number(dashboardData.totalRevenue ?? 0).toLocaleString("vi-VN")} ${CURRENCY}`,
      icon: CircleDollarSignIcon,
      accent: "from-amber-500/20 to-orange-500/5",
    },
    {
      title: "Suất chiếu đang mở",
      value: `${activeShows.length} (${uniqueMoviesCount} phim)`,
      icon: PlayCircleIcon,
      accent: "from-sky-500/20 to-cyan-500/5",
    },
    {
      title: "Người dùng",
      value: dashboardData.totalUser ?? 0,
      icon: UserIcon,
      accent: "from-emerald-500/20 to-teal-500/5",
    },
  ];

  const handleUpdateShow = () => {
    if (!selectedShow) return;
    const numericPrice = Number(editPrice);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Giá vé phải lớn hơn 0!");
      return;
    }

    dispatch(
      updateShow({
        getToken,
        showId: selectedShow._id,
        showPrice: numericPrice,
      })
    ).then((res) => {
      if (res.meta.requestStatus === "fulfilled") {
        setSelectedShow(null);
        dispatch(fetchDashboardData({ getToken }));
      }
    });
  };

  const handleDeleteShow = (showId) => {
    if (!confirm("Bạn chắc chắn muốn xóa suất chiếu này?")) return;

    dispatch(deleteShow({ getToken, showId })).then((res) => {
      if (res.meta.requestStatus === "fulfilled") {
        toast.success("Đã xóa suất chiếu thành công!");
        dispatch(fetchDashboardData({ getToken }));
      } else {
        toast.error(res.payload || "Xóa thất bại!");
      }
    });
  };

  const revenueChart = {
    series: [
      {
        name: "Doanh thu",
        data: dashboardData.revenueByDate?.map((i) => i.revenue) || [],
      },
    ],
    options: {
      chart: { type: "area", toolbar: { show: false }, foreColor: "#94a3b8" },
      theme: { mode: "dark" },
      stroke: { curve: "smooth", width: 3 },
      dataLabels: { enabled: false },
      colors: ["#8b5cf6"],
      grid: { borderColor: "rgba(255,255,255,0.08)" },
      xaxis: {
        categories: dashboardData.revenueByDate?.map((i) => i.date) || [],
      },
    },
  };

  const bookingChart = {
    series: [
      {
        name: "Đơn đặt vé",
        data: dashboardData.bookingsByDate?.map((i) => i.total) || [],
      },
    ],
    options: {
      chart: { type: "bar", toolbar: { show: false }, foreColor: "#94a3b8" },
      theme: { mode: "dark" },
      plotOptions: { bar: { borderRadius: 6, columnWidth: "50%" } },
      dataLabels: { enabled: false },
      colors: ["#38bdf8"],
      grid: { borderColor: "rgba(255,255,255,0.08)" },
      xaxis: {
        categories: dashboardData.bookingsByDate?.map((i) => i.date) || [],
      },
    },
  };

  const topMovieChart = {
    series: [
      {
        name: "Doanh thu",
        data: dashboardData.topMovies?.map((i) => i.revenue) || [],
      },
    ],
    options: {
      chart: { type: "bar", toolbar: { show: false }, foreColor: "#94a3b8" },
      theme: { mode: "dark" },
      plotOptions: { bar: { borderRadius: 6, horizontal: true } },
      dataLabels: { enabled: false },
      colors: ["#f59e0b"],
      grid: { borderColor: "rgba(255,255,255,0.08)" },
      xaxis: {
        categories: dashboardData.topMovies?.map((i) => i.movieTitle) || [],
      },
    },
  };

  return (
    <div className="relative space-y-10 pb-12">
      <BlurCircle top="-100px" left="0" color="purple" />

      <Title text1="Cinema" text2="Dashboard" />

      {/* 3D KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {dashboardCards.map((item, index) => (
          <TiltCard key={index} maxTilt={6} className="rounded-2xl">
            <div
              className={`glass-panel bg-gradient-to-br ${item.accent} rounded-2xl p-5 flex items-center justify-between`}
            >
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  {item.title}
                </p>
                <p className="text-2xl font-bold text-white mt-2">{item.value}</p>
              </div>
              <div className="size-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <item.icon className="size-6 text-accent" />
              </div>
            </div>
          </TiltCard>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5">
          <h2 className="font-semibold text-white mb-3">Doanh thu theo ngày</h2>
          <Chart
            options={revenueChart.options}
            series={revenueChart.series}
            type="area"
            height={280}
          />
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <h2 className="font-semibold text-white mb-3">Số lượng đặt vé theo ngày</h2>
          <Chart
            options={bookingChart.options}
            series={bookingChart.series}
            type="bar"
            height={280}
          />
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-5">
        <h2 className="font-semibold text-white mb-3">Top phim doanh thu cao nhất</h2>
        {dashboardData.topMovies && dashboardData.topMovies.length > 0 ? (
          <Chart
            options={topMovieChart.options}
            series={topMovieChart.series}
            type="bar"
            height={280}
          />
        ) : (
          <p className="text-sm text-slate-400 py-8 text-center">
            Chưa có dữ liệu doanh thu theo phim.
          </p>
        )}
      </div>

      {/* Recent Bookings & Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5">
          <h2 className="font-semibold text-white mb-4">Đặt vé gần đây</h2>
          <div className="space-y-3">
            {(adminBookings || []).slice(0, 5).map((b) => (
              <div
                key={b._id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-white truncate">
                    {b.show?.movie?.title || "N/A"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {b.user?.name || "Khách hàng"} • {(b.bookedSeats || []).join(", ")}
                  </p>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="font-semibold text-gold">
                    {Number(b.amount || 0).toLocaleString("vi-VN")} {CURRENCY}
                  </p>
                  <span
                    className={`text-[11px] ${
                      b.isPaid ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {b.isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                  </span>
                </div>
              </div>
            ))}
            {(!adminBookings || adminBookings.length === 0) && (
              <p className="text-sm text-slate-400">Chưa có đặt vé nào.</p>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <h2 className="font-semibold text-white mb-4">Bình luận mới nhất</h2>
          <div className="space-y-3">
            {(comments || []).slice(0, 5).map((c) => (
              <div
                key={c._id}
                className="p-3 rounded-xl bg-white/5 border border-white/10 text-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-white">
                    {c.user?.name || "Khán giả"}
                  </span>
                  <span className="text-xs text-gold">★ {c.rating}/5</span>
                </div>
                <p className="text-xs text-accent mt-0.5">{c.movie?.title || ""}</p>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">{c.comment}</p>
              </div>
            ))}
            {(!comments || comments.length === 0) && (
              <p className="text-sm text-slate-400">Chưa có bình luận nào.</p>
            )}
          </div>
        </div>
      </div>

      {/* Active Shows */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">
          Suất chiếu đang hoạt động
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeShows.map((show) => (
            <div
              key={show._id}
              className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between pb-4 hover:-translate-y-1 transition-all"
            >
              <div>
                <img
                  src={image_base_url + (show.movie?.poster_path || "")}
                  alt={show.movie?.title || "Movie"}
                  className="h-56 w-full object-cover"
                />
                <p className="font-semibold text-white p-3 pb-1 truncate">
                  {show.movie?.title}
                </p>

                <div className="flex items-center justify-between px-3">
                  <p className="text-base font-bold text-gold">
                    {Number(show.showPrice || 0).toLocaleString("vi-VN")} {CURRENCY}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-slate-300">
                    <StarIcon className="size-4 text-gold fill-gold" />
                    {show.movie?.vote_average?.toFixed(1) || "N/A"}
                  </p>
                </div>

                <p className="px-3 pt-1.5 text-xs text-slate-400">
                  {dateFormat(show.showDateTime)}
                </p>
              </div>

              <div className="flex justify-end gap-3 px-3 mt-3">
                <button
                  type="button"
                  aria-label="Sửa giá vé"
                  onClick={() => {
                    setSelectedShow(show);
                    setEditPrice(show.showPrice);
                  }}
                  className="p-2 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 cursor-pointer"
                >
                  <PencilIcon size={16} />
                </button>

                <button
                  type="button"
                  aria-label="Xóa suất chiếu"
                  onClick={() => handleDeleteShow(show._id)}
                  className="p-2 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer"
                >
                  <TrashIcon size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {selectedShow && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-sm p-6 rounded-3xl">
            <h2 className="text-lg font-bold text-white mb-3">
              Chỉnh sửa giá vé – {selectedShow.movie?.title}
            </h2>

            <input
              type="number"
              min={1}
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="w-full p-3 rounded-xl bg-white/5 border border-white/15 text-white outline-none focus:border-primary"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                type="button"
                onClick={() => setSelectedShow(null)}
                className="px-4 py-2 bg-white/10 text-white rounded-full text-sm cursor-pointer"
              >
                Hủy
              </button>

              <button
                type="button"
                onClick={handleUpdateShow}
                className="px-5 py-2 bg-gradient-to-r from-primary to-accent text-white rounded-full text-sm font-semibold cursor-pointer"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
