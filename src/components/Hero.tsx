import React from "react";
import { Zap } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/redux/hooks";
import Scanner from "./Scanner";

export default function Hero() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const handleStartScan = (url: string) => {
    if (isAuthenticated) {
      // Add timestamp to force re-scan
      navigate(`/results?url=${encodeURIComponent(url)}&t=${Date.now()}`);
    } else {
      navigate(`/login?pendingUrl=${encodeURIComponent(url)}`);
    }
  };

  return (
    <section
      className="relative min-h-[70vh] flex flex-col items-center justify-center pt-20 pb-12 text-center overflow-hidden z-10"
      id="hero-section"
    >
      {/* Visual Ambient Backglow specifically aligned behind the hero badges */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] max-w-[800px] h-[400px] rounded-full opacity-60 pointer-events-none mix-blend-screen"
        style={{
          background: "radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, rgba(99, 102, 241, 0.02) 60%, rgba(0, 0, 0, 0) 100%)",
          filter: "blur(90px)",
        }}
        id="hero-backglow"
      />

      <div className="w-full max-w-5xl mx-auto px-6 relative z-10 animate-float">

        {/* Glowing Badge Pill */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.04)] mb-6"
          id="badge-pill"
        >
          <Zap className="w-3.5 h-3.5 text-blue-500 fill-blue-500/10 animate-pulse" />
          <span className="text-[10px] font-semibold text-blue-300 tracking-widest font-display uppercase">
            FILE SCANNER
          </span>
        </motion.div>

        {/* Main Display Title Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-3xl sm:text-5xl lg:text-6xl leading-[1.1] font-display font-light tracking-tight text-slate-900 max-w-3xl mx-auto"
          id="main-hero-title"
        >
          Discover Hidden Files <span className="block mt-1 font-display font-light">Across <span className="font-serif italic font-normal text-blue-500 px-1 inline-block blue-glow-text">Any Website</span></span>
        </motion.h1>

        {/* Interactive Description Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto mt-4 mb-8 leading-relaxed font-sans"
          id="main-hero-subtitle"
        >
          Scan websites in seconds and uncover downloadable PDFs, DOCX, PPT and other valuable documents.
        </motion.p>

        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-6"
          >
            <button
              onClick={() => navigate("/dashboard")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1.5 mx-auto cursor-pointer font-sans"
              id="hero-dashboard-shortcut"
            >
              Go to Dashboard →
            </button>
          </motion.div>
        )}

        {/* Interactive Scanner core search bar */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          id="scanner-animation-wrapper"
        >
          <Scanner onStartScan={handleStartScan} />
        </motion.div>

      </div>
    </section>
  );
}
