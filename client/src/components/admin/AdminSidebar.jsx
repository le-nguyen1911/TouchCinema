import { assets } from "../../assets/assets";
import {
  LayoutDashboardIcon,
  ListCollapseIcon,
  ListIcon,
  MessageSquareIcon,
  PlusSquareIcon,
  UserIcon,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useUser } from "@clerk/react";

const ADMIN_NAV_LINKS = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboardIcon },
  { name: "Thêm suất chiếu", path: "/admin/add-show", icon: PlusSquareIcon },
  { name: "Danh sách suất chiếu", path: "/admin/list-show", icon: ListIcon },
  { name: "Danh sách đặt vé", path: "/admin/list-booking", icon: ListCollapseIcon },
  { name: "Người dùng", path: "/admin/list-users", icon: UserIcon },
  { name: "Bình luận", path: "/admin/list-comment", icon: MessageSquareIcon },
];

const AdminSidebar = ({ mobileOpen, onClose }) => {
  const { user } = useUser();

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      <aside
        className={`
          fixed md:static top-0 left-0 z-50 md:z-auto
          h-screen md:h-[calc(100vh-64px)]
          w-64 shrink-0
          bg-[#080b18]/95 md:bg-[#080b18]/70 backdrop-blur-xl
          border-r border-white/10
          flex flex-col pt-7 px-3
          transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={onClose}
          className="md:hidden self-end p-1.5 text-slate-400 hover:text-white mb-2 cursor-pointer"
        >
          <X className="size-5" />
        </button>

        <div className="flex flex-col items-center pb-6 border-b border-white/10">
          <img
            className="size-14 rounded-full object-cover border-2 border-primary/50 shadow-[0_0_20px_rgba(139,92,246,0.35)]"
            src={user?.imageUrl || assets.profile}
            alt="Admin"
          />
          <p className="mt-2.5 text-sm font-semibold text-white">
            {user?.fullName || user?.firstName || "Administrator"}
          </p>
          <p className="text-[11px] text-accent">
            {user?.primaryEmailAddress?.emailAddress || "Admin Panel"}
          </p>
        </div>

        <nav className="mt-5 flex flex-col gap-1.5">
          {ADMIN_NAV_LINKS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-primary/25 to-accent/10 text-white border border-primary/40 shadow-[0_0_20px_rgba(139,92,246,0.2)]"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={`size-5 ${isActive ? "text-accent" : "text-slate-400"}`}
                  />
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default AdminSidebar;
