import React, { useState } from "react";
import { Search, ArrowRight } from "lucide-react";

interface ScannerProps {
  onStartScan: (url: string) => void;
}

export default function Scanner({ onStartScan }: ScannerProps) {
  const [url, setUrl] = useState("");
  const tags = ["nasa.gov", "mit.edu", "apple.com"];

  const handlePresetClick = (tag: string) => {
    setUrl(`https://${tag}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    
    let formattedUrl = url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }
    onStartScan(formattedUrl);
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 md:px-0 z-10 relative font-display" id="scanner-wrapper">
      
      {/* Search Input Box Area */}
      <form 
        onSubmit={handleSearchSubmit}
        className="relative flex flex-col md:flex-row items-center w-full rounded-2xl bg-white border border-slate-200 p-1.5 md:pl-5 focus-within:border-blue-500/40 focus-within:shadow-[0_0_20px_rgba(59,130,246,0.08)] transition-all duration-300 backdrop-blur-xl"
        id="scanner-control-bar"
      >
        <div className="flex items-center w-full py-2 md:py-0">
          <Search className="w-4 h-4 text-zinc-550 mr-2.5 flex-shrink-0" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 text-xs md:text-sm focus:ring-0 font-sans"
            placeholder="Enter a website URL..."
            id="url-input-field"
          />
        </div>

        <button
          type="submit"
          disabled={!url.trim()}
          className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs shadow-md shadow-blue-500/10 active:scale-[0.98] transition-all duration-200 flex-shrink-0 cursor-pointer font-display tracking-wide"
          id="trigger-scan-btn"
        >
          <span>Start Scanning</span>
          <ArrowRight className="w-3.5 h-3.5 text-white" />
        </button>
      </form>

      {/* Recommended Demo tag items below search input bar */}
      <div className="flex items-center justify-center gap-3 mt-4 flex-wrap" id="presets-container">
        <span className="text-slate-550 text-[11px] font-medium font-sans">Try Preset Domains:</span>
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => handlePresetClick(tag)}
            className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100/80 text-blue-600 border border-blue-100 transition-all duration-150 cursor-pointer font-display tracking-wider"
            id={`preset-btn-${tag.replace('.', '-')}`}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
