import { Toaster } from "react-hot-toast";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Movie from "./pages/Movie";
import MovieDetail from "./pages/MovieDetail";
import SeatLayout from "./pages/SeatLayout";
import MyBooking from "./pages/MyBooking";
import Favorite from "./pages/Favorite";
import Layout from "./pages/admin/Layout";
import Dashboard from "./pages/admin/Dashboard";
import AddShow from "./pages/admin/AddShow";
import ListBookings from "./pages/admin/ListBookings";
import ListShows from "./pages/admin/ListShows";
import { SignIn, useUser } from "@clerk/react";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import About from "./pages/About";
import Discount from "./pages/Discount";
import ChatAI from "./components/ChatAI";
import ListUser from "./pages/admin/ListUser";
import ListComment from "./pages/admin/ListComment";

const App = () => {
  const isAdminRoute = useLocation().pathname.startsWith("/admin");
  const { user } = useUser();

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(15, 19, 40, 0.92)",
            color: "#f8fafc",
            border: "1px solid rgba(139, 92, 246, 0.35)",
            backdropFilter: "blur(12px)",
          },
        }}
      />
      {!isAdminRoute && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movie" element={<Movie />} />
        <Route path="/movie/:id" element={<MovieDetail />} />
        <Route path="/movie/:id/:date" element={<SeatLayout />} />
        <Route path="/my-booking" element={<MyBooking />} />
        <Route path="/favorite" element={<Favorite />} />
        <Route path="/about" element={<About />} />
        <Route path="/discount" element={<Discount />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-failed" element={<PaymentFailed />} />
        <Route
          path="/admin/*"
          element={
            user ? (
              <Layout />
            ) : (
              <div className="min-h-screen flex justify-center items-center bg-[#05060d]">
                <SignIn fallbackRedirectUrl="/admin" />
              </div>
            )
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="add-show" element={<AddShow />} />
          <Route path="list-show" element={<ListShows />} />
          <Route path="list-booking" element={<ListBookings />} />
          <Route path="list-users" element={<ListUser />} />
          <Route path="list-comment" element={<ListComment />} />
        </Route>
      </Routes>
      {!isAdminRoute && <ChatAI />}
      {!isAdminRoute && <Footer />}
    </>
  );
};

export default App;
