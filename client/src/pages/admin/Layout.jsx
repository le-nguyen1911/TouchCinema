import { useEffect, useState } from "react";
import AdminNavbar from "../../components/admin/AdminNavbar";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchIsAdmin } from "../../redux/adminSlice";
import Loading from "../../components/Loading";
import { useAuth, useUser } from "@clerk/react";

const Layout = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const { user, isLoaded } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { isAdmin, checkingAdmin } = useSelector((state) => state.admin);

  useEffect(() => {
    if (isLoaded && user) {
      dispatch(fetchIsAdmin({ getToken, location, navigate }));
    }
  }, [isLoaded, user, dispatch, getToken, location, navigate]);

  if (!isLoaded || checkingAdmin) {
    return <Loading />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="glass-panel p-8 rounded-3xl text-center max-w-md">
          <h2 className="text-xl font-bold text-white">Không có quyền truy cập</h2>
          <p className="text-sm text-slate-400 mt-2 mb-5">
            Tài khoản của bạn không có quyền quản trị viên.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-primary to-accent text-white text-sm font-semibold cursor-pointer"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AdminNavbar onToggleSidebar={() => setMobileOpen(true)} />
      <div className="flex flex-1 min-h-0">
        <AdminSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <main className="flex-1 px-4 py-8 md:px-10 h-[calc(100vh-64px)] overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
