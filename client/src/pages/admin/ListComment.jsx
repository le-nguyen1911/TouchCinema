import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllComments, deleteComment } from "../../redux/commentSlice";
import { useAuth, useUser } from "@clerk/react";
import { StarIcon } from "lucide-react";
import toast from "react-hot-toast";
import Title from "../../components/admin/Title";

const ListComment = () => {
  const dispatch = useDispatch();
  const { getToken } = useAuth();
  const { user } = useUser();
  const { comments, loading } = useSelector((state) => state.comments);

  useEffect(() => {
    if (user) {
      dispatch(fetchAllComments({ getToken }));
    }
  }, [user, dispatch, getToken]);

  const handleDelete = (id) => {
    if (!confirm("Bạn có chắc muốn xoá bình luận này?")) return;

    dispatch(deleteComment({ commentId: id, getToken })).then((res) => {
      if (res.meta.requestStatus === "fulfilled") {
        toast.success("Đã xoá bình luận!");
      } else {
        toast.error(res.payload || "Xoá thất bại!");
      }
    });
  };

  return (
    <div>
      <Title text1="Quản lý" text2="bình luận" />

      {loading && <p className="text-sm text-accent mt-4">Đang tải bình luận...</p>}

      <div className="glass-panel rounded-2xl mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-slate-300 text-left">
              <th className="p-3.5">Người dùng</th>
              <th className="p-3.5">Phim</th>
              <th className="p-3.5">Nội dung</th>
              <th className="p-3.5">Số sao</th>
              <th className="p-3.5">Ngày</th>
              <th className="p-3.5 text-center">Hành động</th>
            </tr>
          </thead>

          <tbody className="text-slate-200 font-light">
            {comments.map((c) => (
              <tr key={c._id} className="border-b border-white/5 hover:bg-white/[0.03]">
                <td className="p-3.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={c.user?.image || "https://ui-avatars.com/api/?name=U"}
                      alt={c.user?.name || "User"}
                      className="size-8 rounded-full object-cover"
                    />
                    <span className="font-medium text-white">
                      {c.user?.name || "Khán giả"}
                    </span>
                  </div>
                </td>

                <td className="p-3.5 text-accent">{c.movie?.title || "N/A"}</td>
                <td className="p-3.5 max-w-xs truncate">{c.comment}</td>

                <td className="p-3.5">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <StarIcon
                        key={s}
                        className={`size-4 ${
                          c.rating >= s
                            ? "text-gold fill-gold"
                            : "text-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                </td>

                <td className="p-3.5">
                  {new Date(c.createdAt).toLocaleDateString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  })}
                </td>

                <td className="p-3.5 text-center">
                  <button
                    type="button"
                    onClick={() => handleDelete(c._id)}
                    className="px-3 py-1 bg-rose-600/80 hover:bg-rose-600 rounded-full text-white text-xs cursor-pointer"
                  >
                    Xoá
                  </button>
                </td>
              </tr>
            ))}

            {!loading && comments.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                  Không có bình luận nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListComment;
