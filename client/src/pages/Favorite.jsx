import { useAuth, useClerk, useUser } from "@clerk/react";
import BlurCircle from "../components/BlurCircle";
import MovieCard from "../components/MovieCard";
import { useDispatch, useSelector } from "react-redux";
import { fetchFavoriteMovies } from "../redux/favoriteSlice";
import { useEffect } from "react";
import { Heart } from "lucide-react";
import Loading from "../components/Loading";

const Favorite = () => {
  const { getToken } = useAuth();
  const { user, isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const dispatch = useDispatch();

  const { favoriteMovies, loading } = useSelector((state) => state.favorite);

  useEffect(() => {
    if (isSignedIn && user) {
      dispatch(fetchFavoriteMovies({ getToken }));
    }
  }, [isSignedIn, user, dispatch, getToken]);

  if (!isSignedIn) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6">
        <div className="glass-panel p-10 rounded-3xl text-center max-w-md">
          <Heart className="size-12 text-primary mx-auto mb-3" />
          <h1 className="text-xl font-bold text-white">Phim yêu thích</h1>
          <p className="text-sm text-slate-400 mt-2 mb-6">
            Đăng nhập để lưu và quản lý danh sách phim yêu thích của bạn.
          </p>
          <button
            type="button"
            onClick={() => openSignIn()}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-primary to-accent text-white font-semibold cursor-pointer"
          >
            Đăng nhập
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <Loading />;

  return favoriteMovies.length > 0 ? (
    <div className="relative pt-28 pb-24 px-6 md:px-16 lg:px-28 overflow-hidden min-h-[85vh]">
      <BlurCircle top="120px" left="-60px" color="purple" />
      <BlurCircle bottom="40px" right="-40px" color="blue" />

      <div className="max-w-7xl mx-auto">
        <p className="text-xs uppercase tracking-[0.25em] text-accent font-semibold">
          Personal Collection
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1 mb-8">
          Phim Yêu Thích
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 justify-items-center">
          {favoriteMovies.map((item) => (
            <MovieCard movie={item} key={item._id || item.id} />
          ))}
        </div>
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
      <div className="glass-panel p-10 rounded-3xl max-w-md">
        <Heart className="size-12 text-primary mx-auto mb-3 opacity-80" />
        <h1 className="text-xl font-bold text-white">Chưa có phim yêu thích</h1>
        <p className="text-sm text-slate-400 mt-2">
          Nhấn vào biểu tượng trái tim trong trang chi tiết phim để lưu vào danh sách.
        </p>
      </div>
    </div>
  );
};

export default Favorite;
