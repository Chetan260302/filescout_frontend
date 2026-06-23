/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "./components/Header";
import BackgroundGlow from "./components/BackgroundGlow";
import AppRoutes from "./routes/AppRoutes";
import { useAppDispatch, useAppSelector } from "./redux/hooks";
import { logout } from "./slices/authSlice";

export default function App() {
  const [activeSection, setActiveSection] = useState("Home");
  const navigate = useNavigate();
  const location = useLocation();

  const dispatch = useAppDispatch();
  const { isAuthenticated: isLoggedIn, user } = useAppSelector((state) => state.auth);
  const userEmail = user?.email || "";
  const userFullName = user?.fullName || "";

  // Track page scroll to set active highlight on nav links dynamically on home page
  useEffect(() => {
    if (location.pathname === "/dashboard") {
      setActiveSection("dashboard");
      return;
    }
    if (location.pathname !== "/") return;

    const handleScroll = () => {
      const sections = ["how-it-works", "contact"];
      const scrollPosition = window.scrollY + 250; // offset for nav heights

      if (window.scrollY < 350) {
        setActiveSection("Home");
        return;
      }

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          const top = rect.top + window.scrollY;
          const height = rect.height;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  // Smooth scroll and routing navigation handler function
  const handleNavClick = (sectionId: string) => {
    if (sectionId === "Home") {
      navigate("/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActiveSection("Home");
      return;
    }
    
    if (sectionId === "dashboard") {
      navigate("/dashboard");
      setActiveSection("dashboard");
      return;
    }
    
    if (sectionId === "get-started") {
      if (isLoggedIn) {
        navigate("/dashboard");
      } else {
        navigate("/login");
      }
      return;
    }
    
    // If navigating to page subsections from other views
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const targetElement = document.getElementById(sectionId);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
          setActiveSection(sectionId);
        }
      }, 150);
    } else {
      const targetElement = document.getElementById(sectionId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveSection(sectionId);
      }
    }
  };

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-slate-800 selection:bg-blue-500/30 selection:text-slate-900 overflow-x-hidden" id="app-viewport-root">
      {/* Background Halos and Tech Grids */}
      <BackgroundGlow />

      {/* Persistent Sticky Top Header */}
      <Header 
        onNavClick={handleNavClick} 
        activeSection={activeSection} 
        isLoggedIn={isLoggedIn}
        userEmail={userEmail}
        userFullName={userFullName}
        onLogout={handleLogout}
      />

      {/* Main Structural Body */}
      <main className="relative z-10 w-full pt-20" id="main-content-flow">
        <AppRoutes />
      </main>
    </div>
  );
}
