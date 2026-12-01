<div align="center">

<img src="client/src/assets/logo.png" alt="TouchCinema Logo" width="240" />

# TouchCinema — Hệ Thống Đặt Vé Xem Phim 3D Cinematic

**Nền tảng đặt vé xem phim trực tuyến thế hệ mới với giao diện 3D Cinematic, chọn ghế phòng chiếu trực quan theo thời gian thực, thanh toán VNPay tích hợp vé QR Code, email xác nhận tự động và trợ lý AI thông minh.**

<p>
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-2.11-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js & Express" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Clerk-Auth-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk" />
  <img src="https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?style=for-the-badge&logo=openai&logoColor=white" alt="OpenAI" />
  <img src="https://img.shields.io/badge/Cloudinary-Media-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/Vercel-Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</p>

</div>

---

## Mục Lục

1. [Tổng quan dự án](#-tổng-quan-dự-án)
2. [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
3. [Tính năng nổi bật](#-tính-năng-nổi-bật)
4. [Kiến trúc & Cấu trúc thư mục](#-kiến-trúc--cấu-trúc-thư-mục)
5. [Hệ thống API Backend](#-hệ-thống-api-backend)
6. [Cơ chế bảo mật & Toàn vẹn dữ liệu](#-cơ-chế-bảo-mật--toàn-vẹn-dữ-liệu)
7. [Hướng dẫn cài đặt & Chạy dự án](#-hướng-dẫn-cài-đặt--chạy-dự-án)
8. [Cấu hình biến môi trường](#-cấu-hình-biến-môi-trường)
9. [Triển khai (Deployment)](#-triển-khai-deployment)

---

## 🎬 Tổng Quan Dự Án

**TouchCinema** là ứng dụng web Full-Stack MERN (MongoDB, Express 5, React 19, Node.js) mô phỏng trọn vẹn quy trình vận hành một hệ thống rạp chiếu phim hiện đại:

- **Trải nghiệm người dùng (Customer Portal)**: Phong cách **3D Cinematic Dark Luxury** sử dụng bảng màu Midnight Black, Electric Purple, Neon Blue và Luxury Gold; hỗ trợ hiệu ứng 3D Perspective Tilt, Hero Parallax, phòng chiếu 3D trực quan, đặt vé, thanh toán trực tuyến qua cổng **VNPay**, xuất vé **QR Code** và tương tác với **TouchCinema AI Assistant**.
- **Hệ thống quản trị (Cinema CMS `/admin`)**: Bảng điều khiển trực quan với biểu đồ thống kê thực tế, quản lý phim từ TMDB, quản lý lịch chiếu, đơn đặt vé, người dùng và bình luận.

---

## 🛠 Công Nghệ Sử Dụng

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,tailwind,redux,nodejs,express,mongodb,vercel,git,vscode" alt="Tech Stack Icons" />
</p>

### Frontend (`client/`)

| Công nghệ | Hình ảnh / Badge | Phiên bản | Vai trò trong dự án |
| :--- | :--- | :---: | :--- |
| **React** | ![React](https://img.shields.io/badge/-React-20232A?style=flat-square&logo=react) | `^19.2.0` | Xây dựng giao diện SPA theo mô hình component |
| **Vite** | ![Vite](https://img.shields.io/badge/-Vite-646CFF?style=flat-square&logo=vite&logoColor=white) | `^7.2.2` | Bundler và Dev Server tốc độ cao |
| **Tailwind CSS** | ![Tailwind](https://img.shields.io/badge/-TailwindCSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) | `^4.1.17` | Thiết kế UI Dark Luxury, Glassmorphism, 3D Transforms & Responsive |
| **Redux Toolkit** | ![Redux](https://img.shields.io/badge/-Redux_Toolkit-764ABC?style=flat-square&logo=redux&logoColor=white) | `^2.11.0` | Quản lý state tập trung (`show`, `booking`, `admin`, `favorite`, `comments`, `users`, `chatAI`, `search`) |
| **React Router DOM** | ![Router](https://img.shields.io/badge/-React_Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white) | `^7.9.5` | Điều hướng đa trang phía client và phân tách route `/admin/*` |
| **Clerk React** | ![Clerk](https://img.shields.io/badge/-Clerk-6C47FF?style=flat-square&logo=clerk&logoColor=white) | `^6.19.7` | Đăng nhập, đăng ký, quản lý phiên và JWT Token |
| **ApexCharts** | ![ApexCharts](https://img.shields.io/badge/-ApexCharts-008FFB?style=flat-square) | `^5.3.6` | Biểu đồ doanh thu theo ngày, đơn đặt vé và Top phim doanh thu trong Admin Dashboard |
| **Lucide React** | ![Lucide](https://img.shields.io/badge/-Lucide_Icons-F56565?style=flat-square) | `^0.553.0` | Bộ icon vector sắc nét cho toàn bộ giao diện |
| **React YouTube / Markdown / Hot Toast** | ![Libs](https://img.shields.io/badge/-UI_Utilities-8B5CF6?style=flat-square) | `Latest` | Phát trailer YouTube, render câu trả lời Markdown từ AI và thông báo toast |

### Backend & Tích hợp (`server/`)

| Công nghệ / Dịch vụ | Hình ảnh / Badge | Phiên bản | Vai trò trong dự án |
| :--- | :--- | :---: | :--- |
| **Node.js & Express** | ![Express](https://img.shields.io/badge/-Express_5-000000?style=flat-square&logo=express&logoColor=white) | `^5.1.0` | Xây dựng RESTful API server, middleware CORS, Auth & Error Handling |
| **MongoDB & Mongoose** | ![MongoDB](https://img.shields.io/badge/-MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white) | `^9.0.0` | Lưu trữ dữ liệu Phim, Suất chiếu, Đơn đặt vé, Bình luận và Người dùng |
| **Clerk Express** | ![Clerk](https://img.shields.io/badge/-Clerk_Express-6C47FF?style=flat-square&logo=clerk&logoColor=white) | `^1.7.52` | Xác thực JWT phía backend (`protectUser`) & phân quyền Admin/Staff (`protectAdmin`) |
| **VNPay SDK** | ![VNPay](https://img.shields.io/badge/-VNPay_Sandbox-005BAA?style=flat-square) | `^2.4.4` | Tạo URL thanh toán, xác thực chữ ký HMAC-SHA512 cho Return URL & IPN |
| **TMDB API** | ![TMDB](https://img.shields.io/badge/-TMDB_API-01B4E4?style=flat-square&logo=themoviedatabase&logoColor=white) | `v3` | Lấy dữ liệu phim đang chiếu, diễn viên, ảnh backdrop/poster và trailer |
| **OpenAI API** | ![OpenAI](https://img.shields.io/badge/-OpenAI_GPT--4o--mini-412991?style=flat-square&logo=openai&logoColor=white) | `^6.9.1` | Phân tích ý định người dùng (intent detection) & phản hồi trợ lý AI TouchCinema |
| **QRCode & Cloudinary** | ![Cloudinary](https://img.shields.io/badge/-Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white) | `1.5.4 / 2.8.0` | Tạo mã QR vé xem phim và lưu trữ ảnh QR trên cloud |
| **Nodemailer (SMTP)** | ![Gmail](https://img.shields.io/badge/-Nodemailer_SMTP-EA4335?style=flat-square&logo=gmail&logoColor=white) | `^7.0.11` | Gửi email xác nhận kèm thông tin vé và ảnh QR sau khi thanh toán |
| **Inngest** | ![Inngest](https://img.shields.io/badge/-Inngest-6366F1?style=flat-square) | `^3.54.2` | Đồng bộ sự kiện `user.created`, `user.updated`, `user.deleted` từ Clerk vào MongoDB |

---

## ✨ Tính Năng Nổi Bật

### 1. Dành cho Khách hàng (Customer Portal)
- **Trang chủ 3D Cinematic (`/`)**:
  - Hero Banner toàn màn hình với hiệu ứng parallax theo chuyển động chuột và poster nổi 3D (`TiltCard`).
  - Lọc phim theo danh mục: *Now Showing*, *Popular Movies*, *Top Rated*, *Upcoming Movies*, *Recommended For You*.
  - Khu vực chiếu Trailer bom tấn trong khung màn hình 3D.
- **Kho phim & Tìm kiếm (`/movie`)**: Tìm kiếm theo tên phim theo thời gian thực ngay trên Navbar hoặc trang danh sách phim.
- **Chi tiết phim (`/movie/:id`)**:
  - Background backdrop lấy từ TMDB kết hợp poster 3D.
  - Xem Trailer trực tiếp trong modal, xem danh sách diễn viên, thêm/xóa phim yêu thích.
  - Bình luận & đánh giá sao (1–5 sao, lọc theo số sao); chỉ người đã đặt vé phim mới được gửi đánh giá; chủ bình luận có thể xóa bình luận của chính mình.
- **Phòng chiếu 3D & Chọn ghế (`/movie/:id/:date`)**:
  - Màn hình chiếu 3D kèm hiệu ứng ánh sáng rạp phim.
  - Sơ đồ ghế `A–J` (10 ghế/hàng), phân biệt rõ **Ghế thường**, **Ghế VIP (G–J)**, **Ghế đang chọn phát sáng** và **Ghế đã đặt**.
  - Giới hạn tối đa 10 ghế/lần đặt, cập nhật tổng tiền theo thời gian thực, tự động reset ghế khi đổi suất chiếu.
- **Thanh toán VNPay & Vé QR (`/my-booking`, `/payment-success`, `/payment-failed`)**:
  - Thanh toán qua cổng VNPay Sandbox; tự động sinh mã QR vé, lưu vào Cloudinary và gửi email xác nhận.
  - Xem lịch sử đặt vé, mở thẻ vé **TouchCinema Pass** kèm mã QR, hoặc hủy vé chưa thanh toán.
- **Trợ lý AI TouchCinema Assistant**:
  - Hỏi lịch chiếu hôm nay, giờ chiếu theo phim, số ghế trống, tóm tắt/điểm phim, gợi ý phim theo thể loại và tra cứu trạng thái vé đã/chưa thanh toán của tài khoản đang đăng nhập.

### 2. Dành cho Quản trị viên (Cinema CMS — `/admin`)
- **Dashboard (`/admin`)**: Thống kê tổng vé đã bán, tổng doanh thu, suất chiếu đang mở, tổng người dùng; biểu đồ doanh thu theo ngày, đơn đặt vé theo ngày, Top phim doanh thu cao nhất; danh sách đặt vé & bình luận mới nhất; sửa giá hoặc xóa suất chiếu chưa có người đặt.
- **Thêm suất chiếu (`/admin/add-show`)**: Lấy danh sách phim *Now Playing* từ TMDB, chọn nhiều ngày/giờ chiếu theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`) và thiết lập giá vé.
- **Quản lý suất chiếu (`/admin/list-show`)**: Lọc suất chiếu theo ngày, theo dõi số ghế đã giữ và doanh thu tạm tính.
- **Quản lý đặt vé (`/admin/list-booking`)**: Lọc theo trạng thái thanh toán/ngày chiếu, cập nhật trạng thái đã/chưa thanh toán, hủy vé chưa thanh toán.
- **Quản lý người dùng (`/admin/list-users`) & Bình luận (`/admin/list-comment`)**: Xem danh sách người dùng Clerk, xóa tài khoản (tự động giải phóng ghế và dọn dữ liệu liên quan), kiểm duyệt và xóa bình luận.

---

## 🏗 Kiến Trúc & Cấu Trúc Thư Mục

```text
TouchCinema/
├── client/                          # Frontend React + Vite + Tailwind CSS v4
│   ├── public/
│   ├── src/
│   │   ├── assets/                  # Logo, hình ảnh tĩnh và dữ liệu mẫu
│   │   ├── components/
│   │   │   ├── admin/               # AdminNavbar, AdminSidebar, Title
│   │   │   ├── BlurCircle.jsx       # Hiệu ứng ánh sáng nền
│   │   │   ├── ChatAI.jsx           # Widget trợ lý AI TouchCinema
│   │   │   ├── DateSelect.jsx       # Chọn ngày chiếu
│   │   │   ├── FeaturedMovies.jsx   # Danh mục phim nổi bật
│   │   │   ├── Footer.jsx
│   │   │   ├── Heromovies.jsx       # 3D Parallax Hero Banner
│   │   │   ├── Loading.jsx
│   │   │   ├── MovieCard.jsx        # Card phim 3D Tilt
│   │   │   ├── Navbar.jsx
│   │   │   ├── TiltCard.jsx         # Component 3D perspective & glare
│   │   │   └── TrailerMovie.jsx     # Trình phát trailer
│   │   ├── lib/                     # Tiện ích format ngày/giờ Asia/Ho_Chi_Minh
│   │   ├── pages/
│   │   │   ├── admin/               # Layout, Dashboard, AddShow, ListShows, ListBookings, ListUser, ListComment
│   │   │   ├── About.jsx
│   │   │   ├── Discount.jsx
│   │   │   ├── Favorite.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Movie.jsx
│   │   │   ├── MovieDetail.jsx
│   │   │   ├── MyBooking.jsx
│   │   │   ├── PaymentFailed.jsx
│   │   │   ├── PaymentSuccess.jsx
│   │   │   └── SeatLayout.jsx       # Phòng chiếu 3D & chọn ghế
│   │   ├── redux/                   # Redux Toolkit store & 8 slices
│   │   ├── App.jsx
│   │   ├── index.css                # 3D CSS & Dark Luxury theme
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
└── server/                          # Backend Node.js + Express 5 + MongoDB
    ├── configs/
    │   ├── cloudinary.js            # Cấu hình Cloudinary upload QR
    │   ├── db.js                    # Kết nối MongoDB Atlas (serverless cached)
    │   ├── env.js                   # Kiểm tra biến môi trường khi khởi động
    │   └── mail.js                  # Cấu hình Nodemailer SMTP
    ├── controllers/
    │   ├── adminController.js       # Dashboard stats, Top Movies aggregation
    │   ├── bookingController.js     # Đặt ghế nguyên tử, hủy vé, admin update
    │   ├── commentController.js     # CRUD bình luận theo phim
    │   ├── showController.js        # TMDB sync, lịch chiếu theo giờ VN, trailer
    │   ├── userController.js        # Lịch sử vé, yêu thích, quản lý user
    │   └── vnpayController.js       # Tạo link thanh toán, Return & IPN handler
    ├── inngest/
    │   └── index.js                 # Đồng bộ Clerk user webhooks
    ├── middleware/
    │   └── auth.js                  # protectUser & protectAdmin
    ├── models/
    │   ├── Booking.js
    │   ├── Comment.js
    │   ├── Movie.js
    │   ├── Show.js
    │   └── User.js
    ├── routes/                      # Định tuyến API (/api/*)
    ├── services/
    │   ├── intentService.js         # OpenAI intent detection (lazy init)
    │   ├── movieService.js          # Truy vấn phim gợi ý / phổ biến / thể loại
    │   └── paymentService.js        # Xác thực & xác nhận VNPay dùng chung
    ├── utils/
    │   ├── generateQrAndUpload.js   # Sinh QR base64 & upload Cloudinary
    │   ├── removeVietnameseTones.js
    │   └── sendMail.js
    ├── package.json
    ├── server.js
    └── vercel.json
```

---

## 🔌 Hệ Thống API Backend

| Nhóm API | Method & Endpoint | Quyền truy cập | Mô tả |
| :--- | :--- | :--- | :--- |
| **Show / Movie** | `GET /api/show/all` | Public | Lấy danh sách phim đang có suất chiếu sắp tới |
| | `GET /api/show/:movieId` | Public | Chi tiết phim và lịch chiếu nhóm theo ngày (`Asia/Ho_Chi_Minh`) |
| | `GET /api/show/:movieId/trailer` | Public | Lấy key trailer YouTube từ TMDB |
| | `GET /api/show/now-playing` | Admin / Staff | Lấy phim *Now Playing* từ TMDB để tạo lịch chiếu |
| | `POST /api/show/add` | Admin / Staff | Tạo mới suất chiếu và lưu thông tin phim từ TMDB |
| | `PUT /api/show/:id` / `DELETE /api/show/:id` | Admin / Staff | Sửa/xóa suất chiếu (chỉ khi chưa có người đặt ghế) |
| **Booking** | `GET /api/booking/seats/:showId` | Public | Lấy danh sách ghế đã đặt của suất chiếu |
| | `POST /api/booking/create` | User (Auth) | Đặt ghế với cập nhật nguyên tử chống đặt trùng |
| | `DELETE /api/booking/cancel/:bookingId` | Chủ vé / Admin | Hủy vé chưa thanh toán và giải phóng ghế |
| | `PUT /api/booking/admin/update/:bookingId` | Admin / Staff | Cập nhật trạng thái thanh toán hoặc đổi ghế |
| **Payment (VNPay)** | `POST /api/payment/create` | Chủ vé (Auth) | Tạo URL thanh toán VNPay cho vé chưa thanh toán |
| | `GET /api/payment/vnpay-return` | Public (VNPay) | Xác thực chữ ký, đối chiếu số tiền, sinh QR, gửi email & redirect |
| | `GET /api/payment/vnpay-ipn` | Public (VNPay) | Webhook IPN idempotent cập nhật trạng thái thanh toán |
| **User** | `GET /api/user/bookings` | User (Auth) | Lấy lịch sử vé của người dùng đang đăng nhập |
| | `GET /api/user/favorites` | User (Auth) | Lấy danh sách phim yêu thích |
| | `POST /api/user/update-favorite` | User (Auth) | Thêm / bỏ phim yêu thích trong Clerk `privateMetadata` |
| | `GET /api/user/all-user` | Admin / Staff | Danh sách người dùng (có phân trang) |
| | `DELETE /api/user/delete-user/:id` | Admin / Staff | Xóa user và dọn booking/ghế/comment liên quan |
| **Comment** | `GET /api/comment/:movieId` | Public | Lấy bình luận theo phim (hỗ trợ lọc `?star=1..5`) |
| | `POST /api/comment/add` | User (Auth) | Gửi đánh giá (yêu cầu đã đặt vé phim đó) |
| | `DELETE /api/comment/:id` | Chủ comment / Admin | Xóa bình luận |
| | `GET /api/comment/all` | Admin / Staff | Lấy toàn bộ bình luận hệ thống |
| **Admin & AI** | `GET /api/admin/is-admin` | Admin / Staff | Kiểm tra quyền truy cập CMS |
| | `GET /api/admin/dashboard` | Admin / Staff | Tổng doanh thu, số vé, top phim, thống kê theo ngày |
| | `GET /api/admin/all-shows` / `all-bookings` | Admin / Staff | Toàn bộ suất chiếu và đơn đặt vé |
| | `POST /api/ai/ask` | Public / Optional Auth | Chatbot hỏi lịch chiếu, ghế, phim và trạng thái vé |
| | `POST /api/inngest` | Inngest Webhook | Đồng bộ sự kiện user từ Clerk |

---

## 🔒 Cơ Chế Bảo Mật & Toàn Vẹn Dữ Liệu

- **Chống đặt trùng ghế (Concurrency / Race Condition)**: `createBooking` dùng `Show.findOneAndUpdate` với điều kiện kiểm tra từng ghế chưa tồn tại trong `occupiedSeats` và thời gian chiếu còn hiệu lực, tự động rollback nếu bước tạo `Booking` gặp lỗi.
- **Bảo toàn giao dịch VNPay**:
  - Kiểm tra đồng thời chữ ký (`verify.isVerified`), mã kết quả (`vnp_ResponseCode === "00"`) và số tiền (`Number(verify.vnp_Amount) === Number(booking.amount)`).
  - Sử dụng `Booking.findOneAndUpdate({ _id, isPaid: false }, { $set: { isPaid: true } })` làm khóa nguyên tử dùng chung cho cả **IPN** và **Return URL**, đảm bảo mã QR chỉ được tạo 1 lần và email xác nhận chỉ gửi 1 lần dù IPN đến trước hay sau Return.
- **Xác thực & Phân quyền chặt chẽ**: Luôn trích xuất `userId` từ phiên Clerk đã xác thực (`req.auth().userId`), không tin tưởng `userId` gửi từ body; phân tách rõ `protectUser` và `protectAdmin` (`privateMetadata.role` là `admin` hoặc `staff`).
- **Bảo vệ danh sách ghế khi admin sửa thanh toán**: `updateBookingByAdmin` chỉ thay đổi `occupiedSeats` khi có danh sách ghế mới hợp lệ, tránh giải phóng nhầm ghế khi chỉ cập nhật `isPaid`.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu cầu hệ thống
- **Node.js** `>= 18` (khuyến nghị `20+`)
- **npm** `>= 9`
- Tài khoản dịch vụ: **MongoDB Atlas**, **Clerk**, **TMDB API**, **Cloudinary**, **VNPay Sandbox**, **Gmail SMTP App Password** (và **OpenAI API Key** nếu bật Chatbot AI).

### Bước 1: Clone dự án & cài đặt dependencies

```bash
# Cài đặt Backend
cd server
npm install

# Cài đặt Frontend
cd ../client
npm install
```

### Bước 2: Cấu hình biến môi trường
Tạo hoặc cập nhật file `server/.env` và `client/.env` theo mẫu ở mục [Cấu hình biến môi trường](#-cấu-hình-biến-môi-trường).

### Bước 3: Chạy ở môi trường Local (Development)

```bash
# Terminal 1 — Chạy Backend (mặc định http://localhost:3000)
cd server
npm run server

# Terminal 2 — Chạy Frontend (mặc định http://localhost:5173)
cd client
npm run dev
```

### Bước 4: Kiểm tra chất lượng mã nguồn & Build

```bash
# Kiểm tra cú pháp toàn bộ file JS của server
node --check server/server.js

# Kiểm tra ESLint và Build production phía client
cd client
npm run lint
npm run build
```

---

## ⚙ Cấu Hình Biến Môi Trường

### `server/.env`

```env
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# MongoDB Atlas
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/touchcinema?retryWrites=true&w=majority

# Clerk Authentication
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# TMDB API
TMDB_BASE_URL=https://api.themoviedb.org/3
TMDB_ACCESS_TOKEN=<tmdb_read_access_token>

# Cloudinary (Lưu mã QR vé)
CLOUDINARY_CLOUD_NAME=<cloud_name>
CLOUDINARY_API_KEY=<api_key>
CLOUDINARY_API_SECRET=<api_secret>

# VNPay Payment Gateway
VNPAY_TMN_CODE=<tmn_code>
VNPAY_HASH_SECRET=<hash_secret>
VNPAY_HOST=https://sandbox.vnpayment.vn
VNPAY_RETURN_URL=http://localhost:3000/api/payment/vnpay-return

# Nodemailer SMTP (Gửi vé QR qua Email)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<your_email@gmail.com>
SMTP_PASS=<gmail_app_password>

# Inngest (Đồng bộ Clerk User Webhooks)
INNGEST_EVENT_KEY=<inngest_event_key>
INNGEST_SIGNING_KEY=<inngest_signing_key>

# OpenAI (Tùy chọn - cho TouchCinema AI Assistant)
OPENAI_API_KEY=sk-...
```

### `client/.env`

```env
VITE_CURRENCY=₫
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_BASE_URL=http://localhost:3000
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original
```

### Phân quyền tài khoản Admin trên Clerk
Truy cập **Clerk Dashboard → Users → Chọn tài khoản → Metadata → Private metadata** và thêm:

```json
{
  "role": "admin"
}
```

*(Hệ thống cũng hỗ trợ `"role": "staff"` cho các thao tác quản trị được cấp phép.)*

---

## ☁ Triển Khai (Deployment)

Dự án đã cấu hình sẵn `vercel.json` cho cả **Frontend** ([client/vercel.json](file:///D:/Cinema/TouchCinema/client/vercel.json)) và **Backend** ([server/vercel.json](file:///D:/Cinema/TouchCinema/server/vercel.json)):

1. **MongoDB Atlas Network Access**: Thêm `0.0.0.0/0` vào **IP Access List** để các hàm Serverless trên Vercel kết nối được Database.
2. **Backend Vercel**:
   - Root Directory: `server`
   - Khai báo đầy đủ biến môi trường từ `server/.env`, cập nhật `CLIENT_URL` thành domain frontend production (ví dụ `https://touch-cinema.vercel.app`) và `VNPAY_RETURN_URL` thành `https://<backend-domain>/api/payment/vnpay-return`.
3. **Frontend Vercel**:
   - Root Directory: `client`
   - Build Command: `npm run build` | Output Directory: `dist`
   - Cập nhật `VITE_BASE_URL` trỏ tới domain backend production (không có dấu `/` ở cuối).
