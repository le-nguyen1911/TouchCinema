import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BlurCircle from "../components/BlurCircle";
import { Heart, PlayCircleIcon, StarIcon, Ticket, X } from "lucide-react";
import timeFormat from "../lib/timeFormat";
import DateSelect from "../components/DateSelect";
import MovieCard from "../components/MovieCard";
import Loading from "../components/Loading";
import TiltCard from "../components/TiltCard";
import {
  fetchMovieTrailer,
  fetchShowById,
  fetchShows,
  image_base_url,
} from "../redux/showSlice";
import { useDispatch, useSelector } from "react-redux";
import { useAuth, useClerk, useUser } from "@clerk/react";
import {
  fetchFavoriteMovies,
  updateFavoriteMovie,
} from "../redux/favoriteSlice";
import toast from "react-hot-toast";
import {
  addComment,
  deleteComment,
  fetchComments,
} from "../redux/commentSlice";
import YouTube from "react-youtube";

const MovieDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useUser();
  const { openSignIn } = useClerk();
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  const {
    singleShow,
    loadingSingleShow,
    singleShowError,
    shows,
    trailerKey,
  } = useSelector((state) => state.show);
  const favoriteMovies = useSelector((state) => state.favorite.favoriteMovies);
  const { comments } = useSelector((state) => state.comments);

  const [commentText, setCommentText] = useState("");
  const [rating, setRating] = useState(5);
  const [filterStar, setFilterStar] = useState("all");
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    if (user) {
      dispatch(fetchFavoriteMovies({ getToken }));
    }
  }, [user, dispatch, getToken]);

  useEffect(() => {
    dispatch(fetchShowById({ id }));
    dispatch(fetchMovieTrailer({ movieId: id }));
    dispatch(fetchComments({ movieId: id }));
  }, [id, dispatch]);

  useEffect(() => {
    dispatch(fetchShows());
  }, [dispatch]);

  const handleFavorite = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập trước!");
      openSignIn();
      return;
    }
    dispatch(updateFavoriteMovie({ getToken, movieId: id }));
  };

  const handleAddComment = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập!");
      openSignIn();
      return;
    }
    if (!commentText.trim()) {
      toast.error("Vui lòng nhập nội dung bình luận!");
      return;
    }

    const res = await dispatch(
      addComment({
        movieId: id,
        rating,
        comment: commentText.trim(),
        getToken,
      })
    );

    if (addComment.fulfilled.match(res)) {
      toast.success("Đã gửi bình luận!");
      setCommentText("");
      dispatch(
        fetchComments({
          movieId: id,
          star: filterStar === "all" ? "" : filterStar,
        })
      );
    } else {
      toast.error(res.payload || "Không thể gửi bình luận.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    const res = await dispatch(deleteComment({ commentId, getToken }));
    if (deleteComment.fulfilled.match(res)) {
      toast.success("Đã xóa bình luận!");
      dispatch(
        fetchComments({
          movieId: id,
          star: filterStar === "all" ? "" : filterStar,
        })
      );
    } else {
      toast.error(res.payload || "Không thể xóa bình luận.");
    }
  };

  if (loadingSingleShow) return <Loading />;

  if (singleShowError || !singleShow?.movie) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center">
        <div className="glass-panel p-10 rounded-3xl max-w-md">
          <h1 className="text-2xl font-bold text-white mb-2">
            Không tìm thấy thông tin phim
          </h1>
          <p className="text-slate-400 text-sm mb-6">
            {singleShowError || "Phim này không tồn tại hoặc đã ngừng chiếu."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/movie")}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-primary to-accent text-white font-semibold cursor-pointer"
          >
            Quay lại danh sách phim
          </button>
        </div>
      </div>
    );
  }

  const movie = singleShow.movie;
  const datetime = singleShow.dateTime;
  const releaseYear = movie.release_date
    ? String(movie.release_date).split("-")[0]
    : "";
  const isFavorited = favoriteMovies.some((item) => item._id === id);

  return (
    <div className="relative pb-24">
      {/* 3D Backdrop Hero */}
      <div className="relative pt-28 pb-16 px-6 md:px-16 lg:px-28 overflow-hidden">
        {movie.backdrop_path && (
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center opacity-35 scale-105 blur-[2px]"
            style={{
              backgroundImage: `url("${image_base_url}${movie.backdrop_path}")`,
            }}
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#05060d]/70 via-[#05060d]/85 to-[#05060d]" />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-10 items-center md:items-start">
          <TiltCard maxTilt={11} className="w-64 sm:w-72 shrink-0 rounded-3xl">
            <img
              src={image_base_url + movie.poster_path}
              alt={movie.title}
              className="w-full h-[400px] object-cover rounded-3xl border border-white/20 shadow-[0_25px_60px_rgba(0,0,0,0.85),0_0_40px_rgba(139,92,246,0.25)]"
            />
          </TiltCard>

          <div className="relative flex-1 flex flex-col gap-4">
            <BlurCircle top="-100px" left="-100px" color="purple" />

            <span className="inline-block w-max px-3 py-1 rounded-full bg-primary/20 border border-primary/40 text-xs font-semibold uppercase tracking-widest text-accent">
              {movie.original_language ? movie.original_language.toUpperCase() : "ORIGINAL"}
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-sm italic text-gold/90">“{movie.tagline}”</p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/30 text-gold font-semibold">
                <StarIcon className="size-4 fill-gold text-gold" />
                <span>{movie.vote_average?.toFixed(1) || "N/A"}</span>
              </div>
              <span>{timeFormat(movie.runtime)}</span>
              <span>•</span>
              <span>{movie.genres?.map((item) => item.name).join(", ")}</span>
              {releaseYear && (
                <>
                  <span>•</span>
                  <span>{releaseYear}</span>
                </>
              )}
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mt-1">
              {movie.overview}
            </p>

            <div className="flex items-center flex-wrap gap-4 mt-4">
              <a
                href="#dateSelect"
                className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded-full bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white shadow-[0_10px_30px_rgba(139,92,246,0.45)] transition active:scale-95"
              >
                <Ticket className="size-4" />
                <span>Mua vé ngay</span>
              </a>

              {trailerKey && (
                <button
                  type="button"
                  onClick={() => setShowTrailer(true)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white transition cursor-pointer"
                >
                  <PlayCircleIcon className="size-4 text-accent" />
                  <span>Xem Trailer</span>
                </button>
              )}

              <button
                type="button"
                aria-label="Yêu thích"
                onClick={handleFavorite}
                className="p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 transition cursor-pointer active:scale-95"
              >
                <Heart
                  className={`size-5 ${
                    isFavorited ? "fill-primary text-primary" : "text-white"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 md:px-16 lg:px-8">
        {/* Cast Carousel */}
        {Array.isArray(movie.casts) && movie.casts.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-white mb-5">
              Diễn viên tham gia
            </h2>
            <div className="overflow-x-auto no-scrollbar pb-4">
              <div className="flex items-center gap-5 w-max">
                {movie.casts.slice(0, 12).map((cast, index) => (
                  <div
                    className="flex flex-col items-center text-center w-24 shrink-0"
                    key={cast.id || index}
                  >
                    <div className="size-20 rounded-full overflow-hidden border-2 border-primary/30 bg-slate-800">
                      {cast.profile_path ? (
                        <img
                          src={image_base_url + cast.profile_path}
                          alt={cast.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                          {cast.name?.slice(0, 2)}
                        </div>
                      )}
                    </div>
                    <p className="font-medium text-xs text-slate-200 mt-2.5 truncate w-full">
                      {cast.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Date Select */}
        <DateSelect datetime={datetime} id={id} />

        {/* Comments Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold text-white mb-5">
            Đánh giá & Bình luận
          </h2>

          <div className="flex flex-wrap gap-2.5 mb-6">
            {["all", 5, 4, 3, 2, 1].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setFilterStar(item);
                  dispatch(
                    fetchComments({
                      movieId: id,
                      star: item === "all" ? "" : item,
                    })
                  );
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition cursor-pointer border ${
                  filterStar === item
                    ? "bg-gradient-to-r from-primary to-accent text-white border-transparent"
                    : "bg-white/5 border-white/10 text-slate-300 hover:border-primary/40"
                }`}
              >
                {item === "all" ? "Tất cả" : `${item} ⭐`}
              </button>
            ))}
          </div>

          {user ? (
            <div className="glass-panel p-5 rounded-2xl mb-8">
              <div className="flex items-center gap-2 mb-3">
                {[1, 2, 3, 4, 5].map((s) => (
                  <StarIcon
                    key={s}
                    className={`size-6 cursor-pointer transition ${
                      rating >= s
                        ? "text-gold fill-gold"
                        : "text-slate-600 hover:text-slate-400"
                    }`}
                    onClick={() => setRating(s)}
                  />
                ))}
              </div>

              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl outline-none text-sm text-white placeholder-slate-400 focus:border-primary"
                placeholder="Chia sẻ cảm nhận của bạn về bộ phim..."
                rows="3"
              />

              <button
                type="button"
                onClick={handleAddComment}
                className="mt-3 px-6 py-2.5 bg-gradient-to-r from-primary to-accent rounded-full text-sm font-semibold text-white cursor-pointer"
              >
                Gửi bình luận
              </button>
            </div>
          ) : (
            <p className="text-slate-400 text-sm mb-6">
              * Vui lòng đăng nhập để viết bình luận.
            </p>
          )}

          <div className="flex flex-col gap-4">
            {comments.length === 0 && (
              <p className="text-slate-400 italic text-sm">
                Chưa có bình luận nào cho bộ phim này.
              </p>
            )}

            {comments.map((c) => (
              <div
                key={c._id}
                className="glass-panel p-4 rounded-2xl flex gap-4 relative"
              >
                <img
                  src={c.user?.image || "https://ui-avatars.com/api/?name=U"}
                  alt={c.user?.name || "User"}
                  className="size-11 rounded-full object-cover border border-white/15 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm">
                    {c.user?.name || "Khán giả"}
                  </p>

                  <div className="flex gap-1 my-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <StarIcon
                        key={s}
                        className={`size-3.5 ${
                          c.rating >= s
                            ? "text-gold fill-gold"
                            : "text-slate-600"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-slate-300 text-sm break-words">{c.comment}</p>
                </div>

                {c.user?._id === user?.id && (
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c._id)}
                    className="text-xs text-rose-400 hover:text-rose-300 self-start cursor-pointer"
                  >
                    Xóa
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Related Movies */}
        {shows.length > 0 && (
          <div className="mt-20">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-semibold text-white">
                Phim bạn có thể thích
              </h2>
              <button
                type="button"
                onClick={() => {
                  navigate("/movie");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-sm text-accent hover:underline cursor-pointer"
              >
                Xem tất cả
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 justify-items-center">
              {shows
                .filter((item) => item._id !== id)
                .slice(0, 4)
                .map((item) => (
                  <MovieCard movie={item} key={item._id} />
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Trailer Modal */}
      {showTrailer && trailerKey && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl glass-panel rounded-3xl p-3 sm:p-4">
            <button
              type="button"
              aria-label="Đóng trailer"
              onClick={() => setShowTrailer(false)}
              className="absolute -top-3 -right-3 size-9 rounded-full bg-primary text-white flex items-center justify-center shadow-lg cursor-pointer"
            >
              <X className="size-5" />
            </button>
            <div className="aspect-video rounded-2xl overflow-hidden bg-black">
              <YouTube
                videoId={trailerKey}
                opts={{ width: "100%", height: "100%", playerVars: { autoplay: 1 } }}
                className="w-full h-full"
                iframeClassName="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetail;
