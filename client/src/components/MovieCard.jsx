import { ClockIcon, StarIcon, Ticket } from "lucide-react";
import { useNavigate } from "react-router-dom";
import timeFormat from "../lib/timeFormat";
import { image_base_url } from "../redux/showSlice";
import TiltCard from "./TiltCard";

const MovieCard = ({ movie }) => {
  const navigate = useNavigate();

  if (!movie) return null;

  const posterSrc = movie.poster_path
    ? `${image_base_url}${movie.poster_path}`
    : movie.backdrop_path
    ? `${image_base_url}${movie.backdrop_path}`
    : "";

  const releaseYear = movie.release_date
    ? String(movie.release_date).split("-")[0]
    : "";

  const goToDetail = () => {
    navigate(`/movie/${movie._id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <TiltCard
      maxTilt={9}
      className="w-full max-w-[280px] rounded-2xl glass-panel overflow-hidden group"
    >
      <div className="flex flex-col h-full justify-between p-3">
        <div
          onClick={goToDetail}
          className="relative rounded-xl overflow-hidden cursor-pointer aspect-[3/4] bg-slate-900"
        >
          {posterSrc && (
            <img
              src={posterSrc}
              alt={movie.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#05060d] via-transparent to-transparent opacity-80" />

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-gold/40 text-xs font-semibold text-gold">
            <StarIcon className="size-3.5 fill-gold text-gold" />
            <span>{movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}</span>
          </div>

          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs text-slate-300">
            <span className="px-2 py-0.5 rounded bg-white/10 backdrop-blur-md">
              {releaseYear}
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md">
              <ClockIcon className="size-3 text-accent" />
              {timeFormat(movie.runtime)}
            </span>
          </div>
        </div>

        <div className="pt-3 px-1 flex-1 flex flex-col justify-between">
          <div>
            <h3
              onClick={goToDetail}
              className="font-semibold text-base text-white truncate cursor-pointer group-hover:text-accent transition-colors"
            >
              {movie.title}
            </h3>
            <p className="text-xs text-slate-400 mt-1 truncate">
              {movie.genres?.slice(0, 2).map((g) => g.name).join(" • ") || "Phim chiếu rạp"}
            </p>
          </div>

          <button
            type="button"
            onClick={goToDetail}
            className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-primary/90 to-accent/90 hover:from-primary hover:to-accent text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(139,92,246,0.3)] transition cursor-pointer"
          >
            <Ticket className="size-4" />
            <span>Đặt vé ngay</span>
          </button>
        </div>
      </div>
    </TiltCard>
  );
};

export default MovieCard;
