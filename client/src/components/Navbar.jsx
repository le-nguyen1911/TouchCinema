import { Link, useNavigate, useLocation } from "react-router-dom";
import LOGO from "../assets/logo.png";
import { MenuIcon, SearchIcon, TicketPlus, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth, useClerk, UserButton, useUser } from "@clerk/react";
import { useDispatch, useSelector } from "react-redux";
import { clearFavorites, fetchFavoriteMovies } from "../redux/favoriteSlice";
import { setKeyword } from "../redux/searchSlice";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const { user, isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const dispatch = useDispatch();
  const location = useLocation();

  const favoriteMovies = useSelector((state) => state.favorite.favoriteMovies);

  useEffect(() => {
    if (isSignedIn && user) {
      dispatch(fetchFavoriteMovies({ getToken }));
    } else {
      dispatch(clearFavorites());
    }
  }, [isSignedIn, user, dispatch, getToken]);

  const isActive = (path) => location.pathname === path;

  const activeClass =
    "text-white font-semibold relative after:content-[''] after:absolute after:-bottom-1.5 after:left-0 after:w-full after:h-0.5 after:bg-gradient-to-r after:from-primary after:to-accent after:rounded-full";
  const normalClass = "text-slate-300 hover:text-white transition-colors";

  return (
    <header className="fixed top-0 left-0 z-50 w-full flex items-center justify-between px-4 sm:px-6 md:px-14 lg:px-28 py-4 bg-gradient-to-b from-[#05060d]/90 via-[#05060d]/60 to-transparent backdrop-blur-md border-b border-white/5">
      <Link to="/" className="shrink-0 flex items-center gap-2">
        <img src={LOGO} alt="TouchCinema" className="w-36 sm:w-44 h-auto drop-shadow-[0_0_14px_rgba(139,92,246,0.4)]" />
      </Link>

      <nav
        className={`
          max-md:fixed max-md:inset-0 max-md:z-50
          flex flex-col md:flex-row items-center
          max-md:justify-center gap-7 lg:gap-9
          md:px-8 py-3 md:rounded-full
          backdrop-blur-xl bg-[#070914]/95 md:bg-white/5 md:border md:border-white/15
          md:shadow-[0_8px_32px_rgba(0,0,0,0.45)]
          transition-all duration-300 text-sm tracking-wide
          ${isOpen ? "max-md:opacity-100 max-md:pointer-events-auto" : "max-md:opacity-0 max-md:pointer-events-none"}
        `}
      >
        <button
          type="button"
          aria-label="Đóng menu"
          className="md:hidden absolute top-6 right-6 p-2 text-slate-300 hover:text-white"
          onClick={() => setIsOpen(false)}
        >
          <XIcon className="size-6" />
        </button>

        <Link
          to="/"
          onClick={() => {
            setIsOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={isActive("/") ? activeClass : normalClass}
        >
          TRANG CHỦ
        </Link>

        <Link
          to="/movie"
          onClick={() => {
            setIsOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={isActive("/movie") ? activeClass : normalClass}
        >
          PHIM
        </Link>

        <Link
          to="/about"
          onClick={() => {
            setIsOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={isActive("/about") ? activeClass : normalClass}
        >
          GIỚI THIỆU
        </Link>

        <Link
          to="/discount"
          onClick={() => {
            setIsOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={isActive("/discount") ? activeClass : normalClass}
        >
          KHUYẾN MÃI
        </Link>

        {isSignedIn && favoriteMovies.length > 0 && (
          <Link
            to="/favorite"
            onClick={() => {
              setIsOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={isActive("/favorite") ? activeClass : normalClass}
          >
            YÊU THÍCH
          </Link>
        )}

        {isSignedIn && (
          <Link
            to="/my-booking"
            onClick={() => {
              setIsOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={isActive("/my-booking") ? activeClass : normalClass}
          >
            VÉ CỦA TÔI
          </Link>
        )}
      </nav>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="relative">
          {!searchOpen ? (
            <button
              type="button"
              aria-label="Tìm kiếm phim"
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-full bg-white/5 hover:bg-primary/20 border border-white/10 transition cursor-pointer"
            >
              <SearchIcon className="size-5 text-slate-200" />
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-[#0d1124]/95 backdrop-blur-xl px-3.5 py-2 rounded-full border border-primary/40 shadow-[0_0_20px_rgba(139,92,246,0.25)] animate-fadeIn">
              <input
                type="text"
                placeholder="Tìm phim..."
                value={searchText}
                autoFocus
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    dispatch(setKeyword(searchText));
                    navigate("/movie");
                    setSearchOpen(false);
                    setSearchText("");
                  }
                }}
                className="bg-transparent outline-none text-white text-sm w-32 sm:w-48 placeholder-slate-400"
              />
              <button
                type="button"
                aria-label="Đóng tìm kiếm"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchText("");
                }}
              >
                <XIcon className="size-4 text-slate-400 hover:text-white cursor-pointer" />
              </button>
            </div>
          )}
        </div>

        {!user ? (
          <button
            type="button"
            onClick={() => openSignIn()}
            className="px-4 py-2 sm:px-6 bg-gradient-to-r from-primary to-accent hover:opacity-90 rounded-full text-sm font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] transition cursor-pointer"
          >
            Đăng nhập
          </button>
        ) : (
          <UserButton>
            <UserButton.MenuItems>
              <UserButton.Action
                label="Vé của tôi"
                labelIcon={<TicketPlus width={15} />}
                onClick={() => navigate("/my-booking")}
              />
            </UserButton.MenuItems>
          </UserButton>
        )}

        <button
          type="button"
          aria-label="Mở menu"
          className="flex items-center justify-center md:hidden p-2 rounded-lg bg-white/5 border border-white/10 cursor-pointer"
          onClick={() => setIsOpen(true)}
        >
          <MenuIcon className="size-6" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
