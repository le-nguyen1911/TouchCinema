const About = () => {
  const pillars = [
    {
      num: "01",
      text: "Góp phần phát triển điện ảnh Việt Nam, văn hóa và giải trí chuẩn quốc tế cho người Việt.",
    },
    {
      num: "02",
      text: "Mang đến dịch vụ rạp chiếu 3D cao cấp với mức giá hợp lý, đặt vé tức thì.",
    },
    {
      num: "03",
      text: "Kết nối khán giả với những tác phẩm bom tấn toàn cầu và điện ảnh Việt giàu bản sắc.",
    },
  ];

  return (
    <div className="w-full min-h-screen text-white">
      <div
        className="w-full min-h-[70vh] bg-cover bg-center relative flex items-center justify-center pt-24 pb-16 px-6"
        style={{
          backgroundImage:
            "url('https://quangcaongoaitroi.com/wp-content/uploads/2020/04/hinh-thuc-quang-cao-tai-rap-chieu-phim-2.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#05060d]/85 via-[#05060d]/75 to-[#05060d]" />

        <div className="relative z-10 max-w-4xl text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold">
            About TouchCinema
          </p>
          <h1 className="text-3xl md:text-5xl font-bold text-white">
            HỆ THỐNG CHIẾU PHIM 3D HIỆN ĐẠI
          </h1>
          <p className="text-slate-200 leading-relaxed">
            <span className="font-bold text-accent">TouchCinema</span> mang đến trải nghiệm giải trí điện ảnh đỉnh cao với phòng chiếu laser độ phân giải cao, ghế ngồi cao cấp và âm thanh Dolby Atmos sống động.
          </p>
          <p className="text-slate-300 leading-relaxed">
            Không chỉ trình chiếu các siêu phẩm quốc tế, TouchCinema còn đồng hành cùng điện ảnh Việt Nam để mang đến cho khán giả những tác phẩm giàu cảm xúc nhất.
          </p>
        </div>
      </div>

      <div className="py-16 px-6 md:px-16 lg:px-28">
        <h2 className="text-center text-3xl font-bold mb-10 text-white">
          SỨ MỆNH
        </h2>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((p) => (
            <div
              key={p.num}
              className="bg-gradient-to-b from-[#161d3d] to-[#0a0e20] border border-primary/25 rounded-2xl p-7 text-center shadow-xl hover:-translate-y-1 transition"
            >
              <h3 className="text-2xl font-bold mb-3 text-gold">{p.num}</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
