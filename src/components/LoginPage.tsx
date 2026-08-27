/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ILLUSTRATIONS } from '../assets/illustrations';

export const LoginPage: React.FC = () => {
  const { login, resetPassword, loading, error, clearError } = useAuth();

  // Inputs initialized empty without visible demo credentials
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState<boolean>(false);
  const [forgotEmail, setForgotEmail] = useState<string>('');
  const [forgotSuccess, setForgotSuccess] = useState<boolean>(false);
  const [forgotLoading, setForgotLoading] = useState<boolean>(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (!email.trim() || !password.trim()) {
      setFormError('Invalid email or password.');
      return;
    }

    try {
      await login(email.trim(), password, true);
    } catch (err: any) {
      setFormError('Invalid email or password.');
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotLoading(true);
    try {
      await resetPassword(forgotEmail.trim());
      setForgotSuccess(true);
    } catch (err: any) {
      setForgotSuccess(true);
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FD] flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl shadow-indigo-950/10 border border-[#EEF0FD] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        
        {/* ========================================================================= */}
        {/* LEFT SIDE: Large 3D Educational Illustration & Faculty Portal Branding */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#3531AB] via-[#4F46E5] to-[#7B2CBF] p-8 lg:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Background Soft Glows */}
          <div className="absolute -top-12 -left-12 w-64 h-64 bg-indigo-400/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-purple-500/30 rounded-full blur-3xl pointer-events-none" />
          
          {/* Floating Educational Objects */}
          <div className="absolute top-8 right-8 text-yellow-200/80 text-xl animate-float-gentle select-none pointer-events-none">✨</div>
          <div className="absolute bottom-20 left-6 text-indigo-200/70 text-lg animate-float-slow select-none pointer-events-none">🎓</div>
          <div className="absolute top-1/2 left-4 text-purple-200/60 text-base animate-float-bounce select-none pointer-events-none">📚</div>
          <div className="absolute top-28 right-6 text-amber-300/70 text-sm animate-float-slow select-none pointer-events-none">⭐</div>

          {/* Header Branding */}
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-lg text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white block">SPAD</span>
                <span className="text-[10px] font-bold text-indigo-200 tracking-wider uppercase">Faculty Analytics Portal</span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-white mb-3 backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-yellow-300" />
              <span>Academic Intelligence</span>
            </div>

            <h2 className="text-2xl font-black text-white leading-tight mb-2">
              Empowering Student Success
            </h2>
            <p className="text-indigo-100/85 text-xs font-normal leading-relaxed">
              Real-time academic performance insights, attendance tracking, and predictive cohort analytics.
            </p>
          </div>

          {/* Center 3D Character Showcase */}
          <div className="my-auto py-6 relative z-10 flex flex-col items-center justify-center">
            <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
              <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white/90 animate-float-gentle">
                <img
                  src={ILLUSTRATIONS.graduate3DTransparent}
                  alt="Faculty & Student Performance"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-2 -left-2 bg-white text-[#1E1B4B] px-3 py-1 rounded-2xl shadow-lg border border-indigo-100 text-[10px] font-extrabold flex items-center gap-1.5 animate-float-bounce z-20">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-700">Faculty Hub 2026</span>
              </div>
            </div>
          </div>

          {/* Footer Subtext */}
          <div className="pt-4 border-t border-white/15 relative z-10 flex items-center justify-between text-[11px] text-white/80">
            <span className="flex items-center gap-1.5 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-indigo-200" />
              Student Performance Analytics
            </span>
            <span className="font-mono text-indigo-200 text-[10px]">2026</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT SIDE: Clean White Faculty Login Card */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
          <div className="w-full max-w-md mx-auto">
            
            {/* SPAD Logo & Header */}
            <div className="flex flex-col items-center text-center mb-6">
              <div 
                id="spad-logo" 
                className="w-14 h-14 rounded-2xl bg-[#3531AB] text-white flex items-center justify-center shadow-lg shadow-indigo-900/20 mb-3"
              >
                <GraduationCap className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-[#1E1B4B] tracking-tight font-sans">
                SPAD
              </h2>
              <p className="text-xs font-semibold text-[#3531AB] tracking-wide uppercase mt-0.5">
                Student Performance Analytics
              </p>
            </div>

            {/* Welcome Greeting */}
            <div className="text-center mb-6">
              <h1 className="text-2xl font-black text-[#1E1B4B] tracking-tight">
                Welcome Back, Faculty! 👋
              </h1>
            </div>

            {/* Error Message Alert */}
            {(formError || error) && (
              <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <div className="flex-1 font-medium">{formError || error || 'Invalid email or password.'}</div>
              </div>
            )}

            {/* Faculty Login Form: Email + Password only */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    id="input-login-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-[#F8F9FE] text-sm text-[#1E1B4B] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3531AB] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    id="btn-forgot-password"
                    onClick={() => {
                      setShowForgotModal(true);
                      setForgotEmail(email);
                    }}
                    className="text-xs font-semibold text-[#3531AB] hover:underline cursor-pointer transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    id="input-login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 bg-[#F8F9FE] text-sm text-[#1E1B4B] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3531AB] focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="btn-submit-auth"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-4 rounded-2xl bg-[#3531AB] hover:bg-[#2B2793] text-white font-black text-sm shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>LOGIN</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* Forgot Password Modal */}
      {/* ========================================================================= */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#3531AB] flex items-center justify-center mb-4">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#1E1B4B] mb-1">Reset Password</h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Enter your faculty email address and we will send a password reset verification link.
            </p>

            {forgotSuccess ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Password reset email sent! Please check your inbox.</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotSuccess(false);
                  }}
                  className="w-full py-3 rounded-xl bg-[#3531AB] text-white text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Faculty Email</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="faculty@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex-1 py-2.5 rounded-xl bg-[#3531AB] text-white text-xs font-bold hover:bg-[#2A2694] cursor-pointer disabled:opacity-60"
                  >
                    {forgotLoading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
