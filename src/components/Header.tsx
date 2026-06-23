import React from "react";
import { Search, ArrowRight } from "lucide-react";

interface HeaderProps {
  onNavClick?: (section: string) => void;
  activeSection?: string;
  isLoggedIn?: boolean;
  userEmail?: string;
  userFullName?: string;
  onLogout?: () => void;
}

export default function Header({ 
  onNavClick, 
  activeSection = "Home",
  isLoggedIn = false,
  userEmail = "",
  userFullName = "",
  onLogout
}: HeaderProps) {
  const navItems = isLoggedIn 
    ? ["Dashboard", "How It Works", "Contact"] 
    : ["How It Works", "Contact"];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/75 backdrop-blur-lg border-b border-blue-100 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo Section */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => onNavClick?.("Home")}
          id="brand-logo"
        >
          {/* Blue gradient square with search icon */}
          <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-blue-500/30">
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <Search className="w-5 h-5 text-white stroke-[2.5]" />
          </div>

          <span className="text-xl font-display font-semibold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors duration-200">
            FileScout
          </span>
        </div>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-8" id="desktop-nav">
          {navItems.map((item) => {
            const isActive = activeSection.toLowerCase() === item.toLowerCase().replace(/\s+/g, "-");
            return (
              <button
                key={item}
                onClick={() => onNavClick?.(item.toLowerCase().replace(/\s+/g, "-"))}
                className={`text-xs uppercase tracking-wider font-display transition-all duration-200 relative py-1 cursor-pointer ${
                  isActive 
                    ? "text-blue-600 font-semibold" 
                    : "text-black hover:text-blue-600"
                }`}
                id={`nav-${item.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {item}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Action Button */}
        {isLoggedIn ? (
          <div className="flex items-center gap-3 bg-slate-550/40 border border-slate-200/80 rounded-2xl p-1 pr-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.01)] bg-slate-50 cursor-pointer hover:bg-slate-100/60 transition-all" id="logged-in-profile" onClick={() => onNavClick?.("dashboard")}>
            {/* User Avatar Circle */}
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-blue-500/10">
              {userFullName ? userFullName.charAt(0).toUpperCase() : (userEmail ? userEmail.charAt(0).toUpperCase() : "U")}
            </div>
            
            {/* User Metadata */}
            <div className="hidden sm:flex flex-col text-left mr-1">
              <span className="text-[10px] font-bold text-slate-800 font-sans truncate max-w-[100px] leading-tight">
                {userFullName || userEmail.split('@')[0]}
              </span>
              {/* <span className="text-[7.5px] font-bold font-display tracking-widest text-blue-500 uppercase leading-none mt-0.5">
                Enterprise
              </span> */}
            </div>

            {/* Separator */}
            <div className="hidden sm:block w-[1px] h-4 bg-slate-200" />

            {/* Sign Out Action Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onLogout?.();
              }}
              className="text-[9.5px] font-semibold px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-650 hover:text-rose-600 hover:border-rose-100 hover:bg-rose-50/50 transition-all cursor-pointer font-display tracking-wide shadow-sm"
              id="logout-btn"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => onNavClick?.("get-started")}
            className="relative inline-flex items-center justify-center px-[18px] py-[10px] rounded-full text-xs font-display font-semibold tracking-wide bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.97] transition-all duration-200 group cursor-pointer shadow-md shadow-blue-600/10"
            id="get-started-btn"
          >
            Get Started
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 text-white" />
          </button>
        )}
      </div>
    </header>
  );
}
