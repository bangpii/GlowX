import React, { useState, useEffect, useRef } from "react";
import Title from "../components/Title";
import Hero from "../components/Hero";
import Spline from "@splinetool/react-spline";
import AOS from "aos";

const Camera = () => {
  const [showStart, setShowStart] = useState(true);
  const [showContent, setShowContent] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });

    // 🎵 Atur volume background musik biar tidak terlalu keras
    if (audioRef.current) {
      audioRef.current.volume = 0.3;
    }
  }, []);

  // Fungsi saat klik Start
  const handleStart = () => {
    setShowStart(false);

    // Tunda sedikit biar transisi smooth
    setTimeout(() => {
      setShowContent(true);
      audioRef.current.play();
    }, 600);
  };

  return (
    <div className="relative flex flex-col justify-center items-center min-h-screen text-white overflow-hidden">
      {/* 🔹 Background 3D Spline */}
      <div className="absolute inset-0 -z-10">
        <Spline scene="https://prod.spline.design/dl2dTEVETNn1Xxci/scene.splinecode" />
      </div>

      {/* 🔹 Overlay blur lembut */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm -z-[5]" />

      {/* 🔊 Audio background */}
      <audio ref={audioRef} src="/background_sound.mp3" loop preload="auto" />

      {/* 🔹 START SCREEN */}
      {showStart && (
        <div className="absolute inset-0 z-20 flex flex-col justify-center items-center text-center bg-black/40 backdrop-blur-sm">
          <h1
            data-aos="zoom-in"
            className="text-2xl md:text-4xl font-semibold mb-6 text-pink-300 drop-shadow-lg"
          >
            Kasih Gaya Terbaikmu
          </h1>
          <button
            onClick={handleStart}
            data-aos="fade-up"
            className="px-8 py-3 bg-pink-500 hover:bg-pink-600 transition-all rounded-full shadow-lg text-white font-semibold"
          >
            Start
          </button>
        </div>
      )}

      {/* 🔹 Konten utama (Title + Hero) muncul setelah klik Start */}
      {showContent && (
        <div
          data-aos="fade-up"
          className="z-10 flex flex-col items-center justify-center px-6 py-10 rounded-2xl"
        >
          <Title />
          <Hero />
        </div>
      )}
    </div>
  );
};

export default Camera;
