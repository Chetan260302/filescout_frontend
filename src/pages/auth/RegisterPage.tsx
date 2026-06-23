import React, { useState, useEffect } from "react";
import { User, Mail, Lock, ArrowRight, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { RegisterUser, clearError } from "@/slices/authSlice";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pendingUrl = searchParams.get("pendingUrl") || "";

  const { loading, error, isAuthenticated } = useAppSelector((state) => state.auth);

  // Clear previous errors when page mounts
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Redirect on successful registration
  useEffect(() => {
    if (isAuthenticated) {
      if (pendingUrl) {
        navigate(`/results?url=${encodeURIComponent(pendingUrl)}`, { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [isAuthenticated, pendingUrl, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) return;

    dispatch(RegisterUser({ fullName, email, password }));
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-6 relative z-10" id="register-viewport">
      {/* Decorative ambient glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-blue-400/10 blur-[80px] -z-10 animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-indigo-400/10 blur-[90px] -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xl shadow-slate-200/45 relative"
        id="register-card"
      >
        {/* Top Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-blue-50 border border-blue-100 rounded-2xl mb-4 text-blue-600 shadow-sm shadow-blue-100/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-display font-semibold text-slate-900 tracking-tight">
            Request Registry Access
          </h2>
          <p className="text-xs text-slate-500 mt-2 max-w-xs mx-auto font-sans leading-relaxed">
            Create an enterprise profile to authenticate and query crawl indexing services.
          </p>
        </div>

        {/* Error alert message */}
        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-sans flex items-start gap-2.5" id="register-error-alert">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" id="register-form">
          {/* Full Name input field */}
          <div>
            <label className="text-[10px] font-display uppercase tracking-wider text-slate-500 mb-1.5 block">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                disabled={loading}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50/50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium placeholder-slate-400 disabled:opacity-50"
                id="register-fullname-input"
              />
            </div>
          </div>

          {/* Email input field */}
          <div>
            <label className="text-[10px] font-display uppercase tracking-wider text-slate-500 mb-1.5 block">
              Enterprise Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                disabled={loading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50/50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium placeholder-slate-400 disabled:opacity-50"
                id="register-email-input"
              />
            </div>
          </div>

          {/* Password input field */}
          <div>
            <label className="text-[10px] font-display uppercase tracking-wider text-slate-500 mb-1.5 block">
              Security Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50/50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium placeholder-slate-400 disabled:opacity-50"
                id="register-password-input"
              />
            </div>
          </div>

          {/* Sign Up Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-display font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/10 cursor-pointer disabled:opacity-50 active:scale-[0.98]"
            id="register-submit-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Creating Profile...</span>
              </>
            ) : (
              <>
                <span>Register & Continue</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </>
            )}
          </button>
        </form>

        {/* Navigation to Login */}
        <div className="text-center mt-5 pt-4 border-t border-slate-100 text-xs font-sans text-slate-500">
          Already have an account?{" "}
          <button
            onClick={() => navigate(pendingUrl ? `/login?pendingUrl=${encodeURIComponent(pendingUrl)}` : "/login")}
            className="text-blue-600 hover:underline font-semibold font-display tracking-wide cursor-pointer"
            id="register-login-link"
          >
            Sign In
          </button>
        </div>

        {/* Back Link */}
        <div className="text-center mt-4">
          <button
            onClick={() => navigate("/")}
            className="text-[10px] text-slate-450 hover:text-slate-700 font-display font-semibold tracking-wider uppercase cursor-pointer"
            id="register-back-btn"
          >
            ← Back to Landing Console
          </button>
        </div>
      </motion.div>
    </div>
  );
}
