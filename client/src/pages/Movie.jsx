import BlurCircle from "../components/BlurCircle";
import MovieCard from "../components/MovieCard";
import { useDispatch, useSelector } from "react-redux";
import { fetchShows } from "../redux/showSlice";
import { useEffect, useMemo } from "react";
import { setKeyword } from "../redux/searchSlice";
import Loading from "../components/Loading";
import { Film, Search } from "lucide-react";

const Movie = () => {
  const dispatch = useDispatch();
  const { shows, loadingShows } = useSelector((state) => state.show);
  const { keyword } = useSelector((state) => state.search);

  useEffect(() => {
    dispatch(fetchShows());
  }, [dispatch]);

  const filtered = useMemo(() => {
    if (!shows || shows.length === 0) return [];
    const key = keyword?.toLowerCase().trim() || "";
    if (!key) return shows;

    return shows.filter((item) => {
      const title1 = item?.movie?.title?.toLowerCase() || "";
      const title2 = item?.title?.toLowerCase() || "";
      return title1.includes(key) || title2.includes(key);
    });
  }, [shows, keyword]);

  if (loadingShows && (!shows || shows.length === 0)) {
    return <Loading />;
  }

  return (
    <div className="relative pt-28 pb-24 px-6 md:px-16 lg:px-28 overflow-hidden min-h-[85vh]">
      <BlurCircle top="120px" left="-60px" color="purple" />
      <BlurCircle bottom="60px" right="-40px" color="blue" />

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-accent font-semibold">
              TouchCinema Catalog
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {keyword ? `Kết quả cho "${keyword}"` : "Tất Cả Phim Đang Chiếu"}
            </h1>
          </div>

          <div className="flex items-center gap-2 glass-panel px-4 py-2.5 rounded-full w-full sm:w-80">
            <Search className="size-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => dispatch(setKeyword(e.target.value))}
              placeholder="Tìm tên phim..."
              className="bg-transparent outline-none text-sm text-white w-full placeholder-slate-400"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => dispatch(setKeyword(""))}
                className="text-xs text-primary hover:underline shrink-0 cursor-pointer"
              >
                Xóa
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center max-w-lg mx-auto mt-10">
            <Film className="size-12 text-primary mx-auto mb-3 opacity-80" />
            <h2 className="text-xl font-semibold text-white">
              Không tìm thấy phim phù hợp
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              {keyword
                ? "Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc hiện tại."
                : "Hiện chưa có phim nào có suất chiếu mở bán."}
            </p>
            {keyword && (
              <button
                type="button"
                onClick={() => dispatch(setKeyword(""))}
                className="mt-5 px-6 py-2.5 bg-gradient-to-r from-primary to-accent text-white text-sm font-semibold rounded-full cursor-pointer"
              >
                Xóa tìm kiếm
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 justify-items-center">
            {filtered.map((item) => (
              <MovieCard movie={item} key={item._id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Movie;
