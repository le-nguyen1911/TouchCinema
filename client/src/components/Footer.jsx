import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const Footer = () => {
  return (
    <footer className="relative mt-24 border-t border-white/10 bg-[#04050b]/90 backdrop-blur-xl px-6 pt-12 pb-8 md:px-16 lg:px-28 w-full text-slate-300">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <div className="flex flex-col md:flex-row justify-between w-full gap-10 border-b border-white/10 pb-10">
        <div className="md:max-w-96">
          <img alt="TouchCinema" className="h-11" src={logo} />
          <p className="mt-5 text-sm text-slate-400 leading-relaxed">
            Trải nghiệm thế giới điện ảnh 3D đỉnh cao với những bom tấn phòng vé,
            âm thanh vòm sống động và hệ thống đặt vé tức thì – tất cả chỉ trong một lần chạm.
          </p>
          <div className="flex items-center gap-3 mt-5">
            <img
              src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/refs/heads/main/assets/appDownload/googlePlayBtnBlack.svg"
              alt="Google Play"
              className="h-10 w-auto border border-white/20 rounded-lg"
            />
            <img
              src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/refs/heads/main/assets/appDownload/appleStoreBtnBlack.svg"
              alt="App Store"
              className="h-10 w-auto border border-white/20 rounded-lg"
            />
          </div>
        </div>

        <div className="flex-1 flex items-start md:justify-end gap-16 md:gap-28">
          <div>
            <h2 className="font-semibold text-white mb-4">Khám phá</h2>
            <ul className="text-sm space-y-2.5 text-slate-400">
              <li>
                <Link to="/" className="hover:text-primary transition">Trang chủ</Link>
              </li>
              <li>
                <Link to="/movie" className="hover:text-primary transition">Phim đang chiếu</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition">Giới thiệu</Link>
              </li>
              <li>
                <Link to="/discount" className="hover:text-primary transition">Khuyến mãi</Link>
              </li>
              <li>
                <Link to="/favorite" className="hover:text-primary transition">Yêu thích</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-white mb-4">Liên hệ</h2>
            <div className="text-sm space-y-2.5 text-slate-400">
              <p>0377467900</p>
              <p>lenguyen001911@gmail.com</p>
              <p>576 Đoàn Văn Bơ, Quận 4, TP.HCM</p>
            </div>
          </div>
        </div>
      </div>

      <p className="pt-6 text-center text-xs text-slate-500">
        Copyright {new Date().getFullYear()} © TouchCinema. All Rights Reserved.
      </p>
    </footer>
  );
};

export default Footer;
