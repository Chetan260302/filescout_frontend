import React from "react";
import '@mux/mux-video';
import landscape from "../../assets/public/videos/SaaS_background_animation_docume…_202606221328.mp4"
import fileScoutBg from "../../assets/public/videos/digital_landscape.mp4";
export default function BackgroundGlow() {

  const MUX_PLAYBACK_ID = "XEz00s00jTvJoyO4luP00mzp02Mc2TJMZIapOqWiTMfT1TA";
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" id="background-glow-root">
      {/* Immersive Loop Video */}
      {/* <div className="absolute top-0 left-0 w-full h-[100vh] z-0 opacity-50 overflow-hidden">
        <mux-video
          src={`https://stream.mux.com/${MUX_PLAYBACK_ID}.m3u8`}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover animate-slow-pan"
        />
        {/* Soft dark vignette overlay to blend edges and retain text dominance */}
        {/* <div className="absolute inset-0 bg-gradient-to-b from-[#030303]/85 via-transparent to-[#030303]" />
        <div className="absolute inset-0 bg-radial-[circle_at_center,transparent_30%,#030303_90%]" />
      </div> */} 

      <div className="absolute inset-0 w-full h-full opacity-50 z-0 overflow-hidden">
        <video
          // src={landscape} /* Direct local asset path */
          src={fileScoutBg}
          autoPlay
          loop
          muted
          playsInline
          preload="auto" /* Tells the browser to download the whole high-res file immediately */
          className="w-full h-full object-cover animate-slow-pan [image-rendering:crisp-edges]"
        />
        {/* Soft dark vignette overlay to blend edges and retain text dominance */}
        {/* <div className="absolute inset-0 bg-gradient-to-b from-[#030303]/85 via-transparent to-[#030303]" />
        <div className="absolute inset-0 bg-radial-[circle_at_center,transparent_30%,#030303_90%]" /> */}
      </div>

      {/* Prime Center Background Glow with rich blur */}
      <div 
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[900px] h-[55vh] max-h-[600px] rounded-full opacity-50 mix-blend-screen z-10"
        style={{
          background: "radial-gradient(circle, rgba(29, 78, 216, 0.14) 0%, rgba(99, 102, 241, 0.03) 50%, rgba(0, 0, 0, 0) 100%)",
          filter: "blur(110px)",
        }}
        id="glow-core-primary"
      />

      {/* Secondary ambient blue/violet accent glow for extra high-contrast feel */}
      <div
        className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[40vw] max-w-[500px] h-[40vh] max-h-[400px] rounded-full opacity-30 mix-blend-screen z-10"
        style={{
          background: "radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.02) 60%, rgba(0, 0, 0, 0) 100%)",
          filter: "blur(90px)",
        }}
        id="glow-accent-left"
      />

      {/* Grid Pattern overlay with soft opacity to add that technical texture */}
      <div
        className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:44px_44px] z-10"
        id="technical-grid-texture"
      />
    </div>
  );
}
