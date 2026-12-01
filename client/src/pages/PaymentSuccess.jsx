import { CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

const PaymentSuccess = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-6">
      <div className="glass-panel p-10 rounded-3xl max-w-md w-full animate-fadeIn">
        <CheckCircle size={72} className="text-emerald-400 mx-auto mb-4 drop-shadow-[0_0_20px_rgba(52,211,153,0.5)]" />

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
          Thanh toán thành công!
        </h1>

        <p className="text-slate-300 text-sm sm:text-base">
          Vé của bạn đã được xác nhận. Mã QR vào rạp đã được lưu trong tài khoản và gửi về email của bạn.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link
            to="/my-booking"
            className="bg-gradient-to-r from-primary to-accent px-6 py-3 rounded-full text-white text-sm font-semibold shadow-lg"
          >
            Xem vé QR của tôi
          </Link>

          <Link
            to="/"
            className="bg-white/10 hover:bg-white/15 border border-white/15 px-6 py-3 rounded-full text-white text-sm font-medium"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
