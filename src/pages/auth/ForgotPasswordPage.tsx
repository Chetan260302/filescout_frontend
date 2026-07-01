import React, { useState } from "react";
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError(null);

    try {
      await forgotPassword(email.trim());
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-6 relative z-10" id="forgot-password-viewport">
      {/* Decorative ambient glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-blue-400/10 blur-[80px] -z-10 animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-indigo-400/10 blur-[90px] -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xl shadow-slate-200/45 relative"
        id="forgot-password-card"
      >
        {/* Top Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-blue-50 border border-blue-100 rounded-2xl mb-4 text-blue-600 shadow-sm shadow-blue-100/30">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-display font-semibold text-slate-900 tracking-tight">
            Forgot Password
          </h2>
          <p className="text-xs text-slate-500 mt-2 max-w-xs mx-auto font-sans leading-relaxed">
            Enter your email and we'll send you a link to reset your password.
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-sans flex items-start gap-2.5" id="forgot-error-alert">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Success state */}
        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6"
          >
            <div className="inline-flex p-3 bg-emerald-50 border border-emerald-100 rounded-2xl mb-4 text-emerald-600 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-display mb-2">Check Your Email</h3>
            <p className="text-xs text-slate-500 font-sans leading-relaxed max-w-xs mx-auto">
              We've sent a password reset link to <strong className="text-slate-700">{email}</strong>. 
              Check your inbox and follow the link to reset your password.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="mt-6 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer font-display"
              id="back-to-login-btn"
            >
              ← Back to Sign In
            </button>
          </motion.div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4" id="forgot-password-form">
              {/* Email input */}
              <div>
                <label className="text-[10px] font-display uppercase tracking-wider text-slate-500 mb-1.5 block">
                  Email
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
                    placeholder="you@example.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50/50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium placeholder-slate-400 disabled:opacity-50"
                    id="forgot-email-input"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-display font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/10 cursor-pointer disabled:opacity-50 active:scale-[0.98]"
                id="forgot-submit-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </button>
            </form>

            {/* Back to Login */}
            <div className="text-center mt-5 pt-4 border-t border-slate-100 text-xs font-sans text-slate-500">
              Remember your password?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-blue-600 hover:underline font-semibold font-display tracking-wide cursor-pointer"
                id="forgot-login-link"
              >
                Sign In
              </button>
            </div>

            {/* Back Link */}
            <div className="text-center mt-4">
              <button
                onClick={() => navigate("/")}
                className="text-[10px] text-slate-450 hover:text-slate-700 font-display font-semibold tracking-wider uppercase cursor-pointer"
                id="forgot-back-btn"
              >
                ← Back to Home
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
