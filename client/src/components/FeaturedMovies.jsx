import { ArrowRight, Flame, Sparkles, Star, CalendarClock, Film } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import BlurCircle from "./BlurCircle";
import MovieCard from "./MovieCard";
import { useDispatch, useSelector } from "react-redux";
import { fetchShows } from "../redux/showSlice";
import Loading from "./Loading";

const CATEGORIES = [
  { id: "now_showing", label: "Now Showing", icon: Film },
  { id: "popular", label: "Popular Movies", icon: Flame },
  { id: "top_rated", label: "Top Rated", icon: Star },
  { id: "upcoming", label: "Upcoming Movies", icon: CalendarClock },
  { id: "recommended", label: "Recommended For You", icon: Sparkles },
];

const FeaturedMovies = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [activeCategory, setActiveCategory] = useState("now_showing");

  const { shows, loadingShows } = useSelector((state) => state.show);

  useEffect(() => {
    dispatch(fetchShows());
  }, [dispatch]);

  const displayedMovies = useMemo(() => {
    const list = [...(shows || [])];
    switch (activeCategory) {
      case "top_rated":
        return list.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
      case "popular":
        return list.sort((a, b) => (b.casts?.length || 0) - (a.casts?.length || 0) || (b.vote_average || 0) - (a.vote_average || 0));
      case "upcoming":
        return list.sort((a, b) => String(b.release_date || "").localeCompare(String(a.release_date || "")));
      case "recommended":
        return list.filter((m) => (m.vote_average || 0) >= 6.5).length > 0
          ? list.filter((m) => (m.vote_average || 0) >= 6.5)
          : list;
      case "now_showing":
      default:
        return list;
    }
  }, [shows, activeCategory]);

  return (
    <section className="relative px-6 sm:px-12 md:px-16 lg:px-28 py-20 overflow-hidden">
      <BlurCircle top="0" right="-80px" color="purple" />
      <BlurCircle bottom="40px" left="-80px" color="blue" />

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-accent font-semibold">
              Cinematic Selection
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Phim Đang Chiếu & Nổi Bật
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              navigate("/movie");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="group inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <span>Xem tất cả phim</span>
            <ArrowRight className="size-4 text-primary group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
                  active
                    ? "bg-gradient-to-r from-primary to-accent text-white border-transparent shadow-[0_0_20px_rgba(139,92,246,0.45)]"
                    : "bg-white/5 text-slate-300 border-white/10 hover:border-primary/40 hover:text-white"
                }`}
              >
                <Icon className="size-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {loadingShows ? (
          <Loading />
        ) : displayedMovies.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center mt-6">
            <p className="text-slate-300 text-base">
              Hiện chưa có suất chiếu nào đang mở. Vui lòng quay lại sau!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 justify-items-center mt-8">
            {displayedMovies.slice(0, 8).map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        )}

        <div className="flex items-center justify-center mt-14">
          <button
            type="button"
            onClick={() => {
              navigate("/movie");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="px-8 py-3.5 rounded-full bg-white/5 hover:bg-gradient-to-r hover:from-primary hover:to-accent border border-primary/40 text-white text-sm font-semibold transition-all duration-300 hover:-translate-y-1 shadow-[0_10px_30px_rgba(0,0,0,0.4)] cursor-pointer"
          >
            Khám phá toàn bộ kho phim
          </button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedMovies;
