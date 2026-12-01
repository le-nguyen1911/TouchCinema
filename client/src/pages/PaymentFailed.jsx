import { XCircle } from "lucide-react";
import { Link } from "react-router-dom";

const PaymentFailed = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-6">
      <div className="glass-panel p-10 rounded-3xl max-w-md w-full animate-fadeIn">
        <XCircle size={72} className="text-rose-500 mx-auto mb-4" />

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
          Thanh toán thất bại
        </h1>

        <p className="text-slate-400 text-sm sm:text-base">
          Giao dịch không thành công hoặc chữ ký không hợp lệ. Vui lòng thử thanh toán lại từ mục Vé của tôi.
        </p>

        <Link
          to="/my-booking"
          className="inline-block bg-gradient-to-r from-primary to-accent px-7 py-3 mt-7 rounded-full text-white text-sm font-semibold shadow-lg"
        >
          Quay lại lịch sử vé
        </Link>
      </div>
    </div>
  );
};

export default PaymentFailed;
