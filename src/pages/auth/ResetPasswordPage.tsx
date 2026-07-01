import React, { useState } from "react";
import { Lock, Loader2, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "@/services/authService";

export default function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim() || !confirmPassword.trim()) return;

    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (!token) {
      setError("Invalid reset link. Please request a new one.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await resetPassword(token, newPassword);
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-6 relative z-10" id="reset-password-viewport">
      {/* Decorative ambient glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-blue-400/10 blur-[80px] -z-10 animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-indigo-400/10 blur-[90px] -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xl shadow-slate-200/45 relative"
        id="reset-password-card"
      >
        {/* Top Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-blue-50 border border-blue-100 rounded-2xl mb-4 text-blue-600 shadow-sm shadow-blue-100/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-display font-semibold text-slate-900 tracking-tight">
            Reset Password
          </h2>
          <p className="text-xs text-slate-500 mt-2 max-w-xs mx-auto font-sans leading-relaxed">
            Enter your new password below.
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-sans flex items-start gap-2.5" id="reset-error-alert">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* No token warning */}
        {!token && !success && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 text-xs font-sans flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span className="leading-relaxed">Invalid or missing reset link. Please request a new password reset from the login page.</span>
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
            <h3 className="text-sm font-bold text-slate-900 font-display mb-2">Password Updated</h3>
            <p className="text-xs text-slate-500 font-sans leading-relaxed max-w-xs mx-auto">
              Your password has been reset successfully. You can now sign in with your new password.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="mt-6 w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-display font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/10 cursor-pointer active:scale-[0.98]"
              id="go-to-login-btn"
            >
              Go to Sign In
            </button>
          </motion.div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4" id="reset-password-form">
              {/* New Password */}
              <div>
                <label className="text-[10px] font-display uppercase tracking-wider text-slate-500 mb-1.5 block">
                  New Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    disabled={loading || !token}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50/50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium placeholder-slate-400 disabled:opacity-50"
                    id="reset-new-password-input"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-[10px] font-display uppercase tracking-wider text-slate-500 mb-1.5 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    disabled={loading || !token}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50/50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all font-medium placeholder-slate-400 disabled:opacity-50"
                    id="reset-confirm-password-input"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !token}
                className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-display font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/10 cursor-pointer disabled:opacity-50 active:scale-[0.98]"
                id="reset-submit-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Resetting...</span>
                  </>
                ) : (
                  <span>Reset Password</span>
                )}
              </button>
            </form>

            {/* Back to Login */}
            <div className="text-center mt-5 pt-4 border-t border-slate-100">
              <button
                onClick={() => navigate("/login")}
                className="text-[10px] text-slate-450 hover:text-slate-700 font-display font-semibold tracking-wider uppercase cursor-pointer"
                id="reset-back-btn"
              >
                ← Back to Sign In
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
