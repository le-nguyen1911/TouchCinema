import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllUsers, deleteUser } from "../../redux/userSlice";
import { useAuth, useUser } from "@clerk/react";
import toast from "react-hot-toast";
import Title from "../../components/admin/Title";

const ListUser = () => {
  const dispatch = useDispatch();
  const { getToken } = useAuth();
  const { user } = useUser();

  const { loading, list, error, total } = useSelector((state) => state.users);

  useEffect(() => {
    if (user) {
      dispatch(fetchAllUsers({ limit: 50, offset: 0, getToken }));
    }
  }, [user, dispatch, getToken]);

  const handleDelete = (id) => {
    if (!confirm("Bạn có chắc chắn muốn xoá user này?")) return;

    dispatch(deleteUser({ userId: id, getToken })).then((res) => {
      if (res.meta.requestStatus === "fulfilled") {
        toast.success("Xoá user thành công!");
      } else {
        toast.error(res.payload || "Không thể xoá user!");
      }
    });
  };

  return (
    <div>
      <Title text1="Quản lý" text2="người dùng" />

      {loading && <p className="text-sm text-accent mt-4">Đang tải...</p>}
      {error && <p className="text-sm text-rose-400 mt-4">{error}</p>}

      <div className="glass-panel rounded-2xl mt-6 overflow-x-auto">
        <table className="w-full text-sm text-nowrap">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-left text-slate-300">
              <th className="p-3.5">ID</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Tên</th>
              <th className="p-3.5">Vai trò</th>
              <th className="p-3.5 text-center">Hành động</th>
            </tr>
          </thead>

          <tbody className="font-light text-slate-200">
            {list.map((u) => (
              <tr
                key={u.id}
                className="border-b border-white/5 hover:bg-white/[0.03]"
              >
                <td className="p-3.5 font-mono text-xs text-slate-400">{u.id}</td>
                <td className="p-3.5">{u.email}</td>
                <td className="p-3.5 font-medium text-white">{u.name}</td>
                <td className="p-3.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-xs text-accent">
                    {u.role || "user"}
                  </span>
                </td>
                <td className="p-3.5 text-center">
                  <button
                    type="button"
                    onClick={() => handleDelete(u.id)}
                    className="px-3 py-1 bg-rose-600/80 hover:bg-rose-600 text-white rounded-full text-xs cursor-pointer"
                  >
                    Xoá
                  </button>
                </td>
              </tr>
            ))}

            {list.length === 0 && !loading && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400 italic">
                  Chưa có người dùng nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-slate-400">Tổng cộng: {total} người dùng</p>
    </div>
  );
};

export default ListUser;
