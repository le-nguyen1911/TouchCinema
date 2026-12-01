import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import Title from "../../components/admin/Title";
import { CheckIcon, DeleteIcon, StarIcon } from "lucide-react";
import { kconverter } from "../../lib/kconverter";
import { useAuth, useUser } from "@clerk/react";
import { useDispatch, useSelector } from "react-redux";
import {
  addShow,
  fetchNowPlayingMovies,
  image_base_url,
  resetAddShow,
} from "../../redux/showSlice";
import toast from "react-hot-toast";

const AddShow = () => {
  const currency = import.meta.env.VITE_CURRENCY || "₫";
  const { user } = useUser();
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  const {
    nowPlayingMovies,
    loadingNowPlaying,
    nowPlayingError,
    addingShow,
  } = useSelector((state) => state.show);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [dateTimeSelection, setDateTimeSelection] = useState({});
  const [dateTimeInput, setDateTimeInput] = useState("");
  const [showPrice, setShowPrice] = useState("");

  const handleDateTimeAdd = () => {
    if (!dateTimeInput) return;
    const [date, time] = dateTimeInput.split("T");
    if (!date || !time) return;

    setDateTimeSelection((prev) => {
      const times = prev[date] || [];
      if (!times.includes(time)) {
        return { ...prev, [date]: [...times, time] };
      }
      return prev;
    });
    setDateTimeInput("");
  };

  const handleRemoveTime = (date, time) => {
    setDateTimeSelection((prev) => {
      const filteredTimes = prev[date].filter((t) => t !== time);
      if (filteredTimes.length === 0) {
        const rest = { ...prev };
        delete rest[date];
        return rest;
      }
      return {
        ...prev,
        [date]: filteredTimes,
      };
    });
  };

  const handleSubmit = () => {
    const numericPrice = Number(showPrice);
    if (
      !selectedMovie ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      Object.keys(dateTimeSelection).length === 0
    ) {
      toast.error("Vui lòng chọn phim, nhập giá vé > 0 và chọn suất chiếu!");
      return;
    }

    dispatch(
      addShow({
        getToken,
        movieId: selectedMovie,
        dateTimeSelection,
        showPrice: numericPrice,
      })
    )
      .unwrap()
      .then((res) => {
        if (res.success) {
          toast.success("Thêm suất chiếu thành công!");
          setSelectedMovie(null);
          setDateTimeSelection({});
          setDateTimeInput("");
          setShowPrice("");
          dispatch(resetAddShow());
        } else {
          toast.error(res.message || "Thêm suất chiếu thất bại!");
        }
      })
      .catch((err) =>
        toast.error(typeof err === "string" ? err : err?.message || "Thêm thất bại!")
      );
  };

  useEffect(() => {
    if (user) {
      dispatch(fetchNowPlayingMovies({ getToken }));
    }
  }, [user, dispatch, getToken]);

  if (loadingNowPlaying) return <Loading />;

  if (nowPlayingError) {
    return (
      <div className="glass-panel p-8 rounded-3xl max-w-md text-center">
        <p className="text-rose-400 font-semibold mb-2">
          Không thể tải danh sách phim TMDB
        </p>
        <p className="text-sm text-slate-400 mb-4">{nowPlayingError}</p>
        <button
          type="button"
          onClick={() => dispatch(fetchNowPlayingMovies({ getToken }))}
          className="px-5 py-2 rounded-full bg-primary text-white text-sm font-semibold cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <Title text1="Thêm" text2="Suất chiếu" />
      <p className="mt-8 text-base font-medium text-slate-300">
        Chọn phim từ TMDB Now Playing ({nowPlayingMovies.length})
      </p>

      {nowPlayingMovies.length === 0 ? (
        <p className="text-sm text-slate-400 mt-4">Không có phim khả dụng.</p>
      ) : (
        <div className="overflow-x-auto pb-4 mt-4">
          <div className="flex gap-4 w-max">
            {nowPlayingMovies.map((movie) => {
              const selected = selectedMovie === movie.id;
              return (
                <div
                  key={movie.id}
                  onClick={() => setSelectedMovie(movie.id)}
                  className={`relative w-40 cursor-pointer transition-all duration-300 hover:-translate-y-1 ${
                    selected ? "ring-2 ring-accent rounded-xl" : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <div className="relative rounded-xl overflow-hidden bg-slate-900">
                    <img
                      src={image_base_url + movie.poster_path}
                      alt={movie.title}
                      className="w-full h-56 object-cover"
                    />
                    <div className="text-xs flex items-center justify-between p-2 bg-black/75 w-full absolute bottom-0 left-0">
                      <p className="flex items-center gap-1 text-gold">
                        <StarIcon className="size-3.5 fill-gold text-gold" />
                        {movie.vote_average?.toFixed(1)}
                      </p>
                      <p className="text-slate-300">
                        {kconverter(movie.vote_count)}
                      </p>
                    </div>
                  </div>
                  {selected && (
                    <div className="absolute top-2 right-2 flex items-center justify-center bg-gradient-to-r from-primary to-accent size-6 rounded-full shadow-lg">
                      <CheckIcon className="size-4 text-white" strokeWidth={2.5} />
                    </div>
                  )}
                  <p className="font-medium text-sm text-white truncate mt-2">
                    {movie.title}
                  </p>
                  <p className="text-slate-400 text-xs">{movie.release_date}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 max-w-2xl">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Giá suất chiếu
          </label>
          <div className="flex items-center gap-2 glass-panel px-4 py-2.5 rounded-xl">
            <input
              type="number"
              min={1}
              value={showPrice}
              onChange={(e) => setShowPrice(e.target.value)}
              placeholder="Ví dụ: 75000"
              className="outline-none bg-transparent text-white w-full"
            />
            <span className="text-gold font-semibold">{currency}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Chọn ngày và giờ chiếu
          </label>
          <div className="flex gap-2 glass-panel p-1.5 pl-3 rounded-xl">
            <input
              type="datetime-local"
              value={dateTimeInput}
              onChange={(e) => setDateTimeInput(e.target.value)}
              className="outline-none bg-transparent text-white text-sm flex-1"
              step="60"
            />
            <button
              type="button"
              onClick={handleDateTimeAdd}
              className="bg-primary hover:bg-primary-dull text-white px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Thêm
            </button>
          </div>
        </div>
      </div>

      {Object.keys(dateTimeSelection).length > 0 && (
        <div className="mt-6 glass-panel p-5 rounded-2xl max-w-2xl">
          <h2 className="text-sm font-semibold text-white mb-3">
            Lịch chiếu đã chọn
          </h2>
          <ul className="space-y-3">
            {Object.entries(dateTimeSelection).map(([date, times]) => (
              <li key={date}>
                <div className="text-xs font-semibold text-accent">{date}</div>
                <div className="flex flex-wrap gap-2 mt-1.5 text-sm">
                  {times.map((time) => (
                    <div
                      key={time}
                      className="border border-primary/40 bg-primary/15 px-3 py-1 flex items-center rounded-full text-xs text-white"
                    >
                      <span>{time}</span>
                      <DeleteIcon
                        onClick={() => handleRemoveTime(date, time)}
                        className="ml-2 size-4 text-rose-400 hover:text-rose-300 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={addingShow}
        className="bg-gradient-to-r from-primary to-accent text-white px-8 py-3 mt-8 rounded-full font-semibold shadow-lg transition cursor-pointer disabled:opacity-50"
      >
        {addingShow ? "Đang lưu..." : "Thêm suất chiếu"}
      </button>
    </div>
  );
};

export default AddShow;
