// 📄 BookingConfirmation.jsx (Polished with centered Lottie + improved audio + layout)
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiHome } from "react-icons/fi";
import confetti from "canvas-confetti";


const BookingConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(10);

  const {
    restaurantName,
    date,
    time,
    numberOfPeople,
    confirmationMethod,
  } = location.state || {};

  const user = JSON.parse(localStorage.getItem("user")) || {};

  useEffect(() => {
    const audio = new Audio("https://cdn.pixabay.com/audio/2022/03/15/audio_1b2418cafa.mp3");
    audio.play().catch(() => {}); // prevent autoplay block warning

    const newBooking = {
      restaurantName,
      date,
      time,
      numberOfPeople,
      confirmationMethod,
      status: "Confirmed",
    };
    const existing = JSON.parse(localStorage.getItem("bookings")) || [];
    localStorage.setItem("bookings", JSON.stringify([newBooking, ...existing]));

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#FFA500", "#FFB347", "#FFD580"]
    });
  }, [restaurantName, date, time, numberOfPeople, confirmationMethod]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          navigate("/reservations");
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="h-screen bg-white px-4 flex flex-col items-center justify-center overflow-hidden">
      <div className="max-w-xl w-full bg-white rounded-lg border border-gray-200 shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <button onClick={() => navigate('/home')} className="text-orange-500">
            <FiHome className="w-6 h-6" />
          </button>
        </div>

        <div className="px-8 py-10 text-center">
          <div className="flex flex-col items-center mb-4">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shadow-md">
  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
</div>
            <h1 className="text-2xl font-extrabold text-gray-900 mt-3">Booking Confirmed!</h1>
            <p className="text-sm text-gray-600 mt-1">You will receive a confirmation shortly.</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-md text-left text-base text-gray-800 space-y-2 mb-6 border border-orange-100">
            <p><span className="font-semibold">Restaurant:</span> {restaurantName}</p>
            <p><span className="font-semibold">Date:</span> {date}</p>
            <p><span className="font-semibold">Time:</span> {time}</p>
            <p><span className="font-semibold">Guests:</span> {numberOfPeople}</p>
            <p><span className="font-semibold">Confirmation via:</span> {confirmationMethod || "Email"}</p>
            {user?.name && <p><span className="font-semibold">Customer Name:</span> {user.name}</p>}
            {user?.email && <p><span className="font-semibold">Email:</span> {user.email}</p>}
          </div>

          <div className="flex flex-row justify-center items-center gap-4 mt-6">
            <button
              onClick={() => navigate("/reservations")}
              className="book-table-button px-6 py-2"
            >
              Go to My Reservations
            </button>
            <button
              onClick={() => navigate("/home")}
              className="view-menu-button px-6 py-2"
            >
              Back to Home
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-6">Redirecting in {countdown} seconds...</p>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
