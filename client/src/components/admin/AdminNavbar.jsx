import LOGO from "../../assets/logo.png";
import { Link } from "react-router-dom";
import { UserButton } from "@clerk/react";
import { ArrowLeft, Menu } from "lucide-react";

const AdminNavbar = ({ onToggleSidebar }) => {
  return (
    <header className="flex items-center justify-between px-4 sm:px-6 md:px-10 h-16 bg-[#070a17]/90 backdrop-blur-xl border-b border-white/10 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            aria-label="Mở menu quản trị"
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-slate-200 cursor-pointer"
          >
            <Menu className="size-5" />
          </button>
        )}
        <Link to="/" className="flex items-center gap-3">
          <img src={LOGO} alt="TouchCinema" className="w-32 sm:w-36 h-auto" />
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/40 text-[11px] font-semibold uppercase tracking-widest text-accent">
            Cinema CMS
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
        >
          <ArrowLeft className="size-3.5" />
          <span>Về trang chủ</span>
        </Link>
        <UserButton />
      </div>
    </header>
  );
};

export default AdminNavbar;
