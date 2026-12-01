import { useEffect, useState } from "react";
import { assets } from "../assets/assets";
import heroFallbackBg from "../assets/backgroundImage.png";
import { ArrowRight, CalendarIcon, ClockIcon, Sparkles, StarIcon, Ticket } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { image_base_url } from "../redux/showSlice";
import timeFormat from "../lib/timeFormat";
import TiltCard from "./TiltCard";

const Heromovies = () => {
  const navigate = useNavigate();
  const shows = useSelector((state) => state.show.shows);
  const [activeIndex, setActiveIndex] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const slides = shows && shows.length > 0 ? shows.slice(0, 5) : [];
  const currentMovie = slides[activeIndex % Math.max(slides.length, 1)] || null;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleMouseMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 14;
    setParallax({ x, y });
  };

  const backdropUrl = currentMovie?.backdrop_path
    ? `${image_base_url}${currentMovie.backdrop_path}`
    : heroFallbackBg;

  const posterUrl = currentMovie?.poster_path
    ? `${image_base_url}${currentMovie.poster_path}`
    : heroFallbackBg;

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16 px-6 md:px-14 lg:px-28"
    >
      {/* Parallax Backdrop Layer */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center transition-all duration-700 scale-105"
        style={{
          backgroundImage: `url("${backdropUrl}")`,
          transform: `translate3d(${-parallax.x * 0.6}px, ${-parallax.y * 0.6}px, 0) scale(1.07)`,
        }}
      />

      {/* Cinematic Depth Overlays */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#05060d] via-[#05060d]/85 to-[#05060d]/45" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#05060d] via-transparent to-[#05060d]/60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/3 size-[420px] rounded-full bg-primary/20 blur-[130px] -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-1/4 size-[340px] rounded-full bg-accent/15 blur-[120px] -z-10"
      />

      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Story Column */}
        <div
          key={currentMovie?._id || "default-hero"}
          className="lg:col-span-7 flex flex-col items-start gap-5 animate-fadeIn"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-primary/35 backdrop-blur-md text-xs uppercase tracking-widest text-accent">
            <Sparkles className="size-3.5 text-gold" />
            <span>TouchCinema 3D Experience</span>
          </div>

          {!currentMovie && (
            <img src={assets.marvelLogo} className="max-h-10" alt="Featured" />
          )}

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-extrabold leading-[1.08] tracking-tight text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.75)]">
            {currentMovie ? currentMovie.title : "Thế Giới Điện Ảnh 3D Đỉnh Cao"}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <span className="px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary font-medium">
              {currentMovie?.genres?.slice(0, 3).map((g) => g.name).join(" • ") ||
                "Hành động • Viễn tưởng"}
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CalendarIcon className="size-4 text-accent" />
              {currentMovie?.release_date?.split("-")[0] || "2026"}
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <ClockIcon className="size-4 text-accent" />
              {currentMovie?.runtime ? timeFormat(currentMovie.runtime) : "2h 18m"}
            </span>
            {currentMovie?.vote_average ? (
              <span className="flex items-center gap-1 text-gold font-semibold">
                <StarIcon className="size-4 fill-gold text-gold" />
                {currentMovie.vote_average.toFixed(1)}
              </span>
            ) : null}
          </div>

          <p className="max-w-xl text-slate-300/90 text-sm sm:text-base leading-relaxed line-clamp-3">
            {currentMovie?.overview ||
              "Đặt vé siêu tốc, chọn ghế phòng chiếu 3D trực quan và tận hưởng âm thanh Dolby Atmos sống động tại hệ thống rạp TouchCinema."}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                if (currentMovie?._id) {
                  navigate(`/movie/${currentMovie._id}`);
                } else {
                  navigate("/movie");
                }
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-primary via-violet-500 to-accent text-white font-semibold shadow-[0_12px_35px_rgba(139,92,246,0.45)] hover:shadow-[0_16px_45px_rgba(56,189,248,0.5)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
            >
              <Ticket className="size-5" />
              <span>{currentMovie ? "Đặt vé ngay" : "Khám phá phim"}</span>
              <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => {
                navigate("/movie");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 backdrop-blur-md text-slate-200 font-medium transition cursor-pointer"
            >
              <span>Lịch chiếu hôm nay</span>
            </button>
          </div>

          {slides.length > 1 && (
            <div className="flex items-center gap-2.5 pt-4">
              {slides.map((slide, idx) => (
                <button
                  key={slide._id}
                  type="button"
                  aria-label={`Xem phim ${slide.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex % slides.length
                      ? "w-8 bg-gradient-to-r from-primary to-accent"
                      : "w-2.5 bg-white/25 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right 3D Floating Poster */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <TiltCard maxTilt={12} className="w-64 sm:w-72 md:w-80 rounded-3xl">
            <div
              onClick={() => {
                if (currentMovie?._id) {
                  navigate(`/movie/${currentMovie._id}`);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="relative rounded-3xl overflow-hidden border border-white/20 shadow-[0_30px_70px_rgba(0,0,0,0.85),0_0_50px_rgba(139,92,246,0.28)] cursor-pointer animate-float-slow"
            >
              <img
                src={posterUrl}
                alt={currentMovie?.title || "TouchCinema Featured"}
                className="w-full h-[380px] sm:h-[440px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05060d] via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs text-slate-200">
                  4K Laser • Dolby Atmos
                </span>
                {currentMovie?.vote_average ? (
                  <span className="px-2.5 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs font-bold flex items-center gap-1">
                    <StarIcon className="size-3.5 fill-gold" />
                    {currentMovie.vote_average.toFixed(1)}
                  </span>
                ) : null}
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
};

export default Heromovies;
