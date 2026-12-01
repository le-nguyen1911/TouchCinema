import { useState } from "react";
import YouTube from "react-youtube";
import { dummyTrailers } from "../assets/assets";
import BlurCircle from "./BlurCircle";
import { Play } from "lucide-react";

const TrailerMovie = () => {
  const [current, setCurrent] = useState(dummyTrailers[0]);

  const getVideoId = (url) => url?.split("v=")[1]?.split("&")[0] || "";

  const opts = {
    width: "100%",
    height: "480",
    playerVars: {
      controls: 1,
      modestbranding: 1,
      rel: 0,
    },
  };

  return (
    <section className="relative px-6 md:px-16 lg:px-28 py-20 overflow-hidden">
      <BlurCircle top="-40px" right="-80px" color="blue" />

      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
            3D Screening Room
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Trailers Bom Tấn
          </h2>
        </div>

        {/* 3D Cinema Screen Frame */}
        <div className="relative glass-panel p-3 sm:p-4 rounded-3xl shadow-[0_30px_80px_rgba(0,0,0,0.85),0_0_50px_rgba(56,189,248,0.16)]">
          <div className="rounded-2xl overflow-hidden bg-black aspect-video">
            <YouTube
              videoId={getVideoId(current.videoUrl)}
              opts={opts}
              className="w-full h-full"
              iframeClassName="w-full h-full"
            />
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar mt-6 pb-2">
          {dummyTrailers.map((t, i) => {
            const active = t === current;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setCurrent(t)}
                className={`relative shrink-0 w-40 sm:w-48 h-24 sm:h-28 rounded-xl overflow-hidden border transition-all cursor-pointer group ${
                  active
                    ? "border-accent shadow-[0_0_20px_rgba(56,189,248,0.45)] scale-[1.03]"
                    : "border-white/10 opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={t.image}
                  alt={`Trailer ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div
                    className={`size-9 rounded-full flex items-center justify-center backdrop-blur-md transition ${
                      active ? "bg-primary text-white" : "bg-black/50 text-white/80 group-hover:bg-primary/80"
                    }`}
                  >
                    <Play className="size-4 fill-current ml-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TrailerMovie;
