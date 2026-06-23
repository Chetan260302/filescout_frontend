import React, { useState } from "react";
import { Send, Check } from "lucide-react";

export default function CompanyInfo() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !msg.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail("");
      setMsg("");
    }, 3000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 relative z-10 pb-24 space-y-32" id="company-info-root">

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest font-display">Three Step Protocol</span>
          <h2 className="text-2xl sm:text-4xl font-display font-light text-slate-900 tracking-tight mt-2">
            Simple. Automated. <span className="font-serif italic text-blue-500">Precise.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative max-w-5xl mx-auto" id="steps-grid">
          {/* Timeline connecting line */}
          <div className="hidden md:block absolute top-1/2 -translate-y-1/2 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-blue-500/5 via-blue-500/20 to-blue-500/5 z-0" />

          {/* Step 1 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 flex flex-col items-center text-center relative z-10 hover:border-blue-300 shadow-sm transition-colors duration-200" id="step-col-1">
            <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display font-light text-blue-600 text-base mb-4">
              01
            </div>
            <h3 className="text-xs font-semibold text-slate-800 font-display uppercase tracking-wider">Submit URL</h3>
            <p className="text-xs text-slate-600 mt-2.5 max-w-xs leading-relaxed font-sans">
              Enter the target domain address into the command bar inside our responsive landing console above.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 flex flex-col items-center text-center relative z-10 hover:border-blue-300 shadow-sm transition-colors duration-200" id="step-col-2">
            <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display font-light text-blue-600 text-base mb-4">
              02
            </div>
            <h3 className="text-xs font-semibold text-slate-800 font-display uppercase tracking-wider">Recursive Retrieval</h3>
            <p className="text-xs text-slate-600 mt-2.5 max-w-xs leading-relaxed font-sans">
              Our automated indexing agents parse directory structures, isolated files, page assets, and index maps.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 flex flex-col items-center text-center relative z-10 hover:border-blue-300 shadow-sm transition-colors duration-200" id="step-col-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display font-light text-blue-600 text-base mb-4">
              03
            </div>
            <h3 className="text-xs font-semibold text-slate-800 font-display uppercase tracking-wider">Explore and Extract</h3>
            <p className="text-xs text-slate-600 mt-2.5 max-w-xs leading-relaxed font-sans">
              Filter results by file format, browse summaries, review metadata levels, and copy original secure URLs.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="scroll-mt-24 max-w-5xl mx-auto">
        <div className="w-full rounded-2xl bg-blue-50/20 border border-blue-100/50 px-6 py-10 md:p-12 flex flex-col md:flex-row gap-10 items-center justify-between shadow-sm" id="contact-wrapper">
          <div className="max-w-md">
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-widest font-display">Get in Touch</span>
            <h3 className="text-xl sm:text-2xl font-display font-light text-black tracking-tight mt-2">
              Have questions exploring? Our compliance team is here.
            </h3>
            <p className="text-xs text-black leading-relaxed mt-3 font-sans">
              Need assistance auditing protected paths, or curious about custom file format schemas? Shoot us a thread.
            </p>
          </div>

          <form onSubmit={handleContactSubmit} className="w-full max-w-sm flex flex-col gap-3" id="contact-form">
            <div>
              <label className="text-[10px] font-display uppercase tracking-wider text-black mb-1 block">Your Enterprise Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-10 rounded-lg bg-white border border-slate-200 px-3.5 text-xs font-sans text-slate-800 focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium"
                id="contact-email-input"
              />
            </div>

            <div>
              <label className="text-[10px] font-display uppercase tracking-wider text-black mb-1 block">Message / Inquiry</label>
              <textarea
                required
                rows={3}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Describe your scanning requirements or feature request..."
                className="w-full rounded-lg bg-white border border-slate-200 p-3.5 text-xs font-sans text-slate-800 focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium resize-none"
                id="contact-msg-textarea"
              />
            </div>

            <button
              type="submit"
              className="h-10 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-xs font-display font-medium flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
              id="contact-submit-btn"
            >
              {submitted ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Inquiry Sent Successfully!</span>
                </>
              ) : (
                <span>Send Message</span>
              )}
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center pt-8 border-t border-slate-200 text-[11px] text-slate-450 flex flex-col sm:flex-row items-center justify-between gap-4 font-display">
        <span>© 2026 FileScout. All metadata and intelligence parameters reserved.</span>
        <div className="flex gap-6 uppercase tracking-wider">
          <span className="hover:text-slate-700 cursor-pointer transition-colors">Privacy</span>
          <span className="hover:text-slate-700 cursor-pointer transition-colors">Terms</span>
          <span className="hover:text-slate-700 cursor-pointer transition-colors">SLA</span>
        </div>
      </footer>
    </div>
  );
}
