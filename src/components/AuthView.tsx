import React, { useState } from 'react';
import { ShieldCheck, KeyRound, AlertCircle, ArrowRight } from 'lucide-react';
import { UserAccount } from '../types';

interface AuthViewProps {
  authMode: 'login' | 'register';
  setAuthMode: (mode: 'login' | 'register') => void;
  emailInput: string;
  setEmailInput: (val: string) => void;
  passwordInput: string;
  setPasswordInput: (val: string) => void;
  nameInput: string;
  setNameInput: (val: string) => void;
  authError: string;
  pending2FAUser: UserAccount | null;
  loginTotpInput: string;
  setLoginTotpInput: (val: string) => void;
  onEmailAuth: (e: React.FormEvent) => void;
  onVerify2FALogin: (e: React.FormEvent) => void;
  onCancel2FA: () => void;
  onDemoLogin: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  authMode,
  setAuthMode,
  emailInput,
  setEmailInput,
  passwordInput,
  setPasswordInput,
  nameInput,
  setNameInput,
  authError,
  pending2FAUser,
  loginTotpInput,
  setLoginTotpInput,
  onEmailAuth,
  onVerify2FALogin,
  onCancel2FA,
  onDemoLogin,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-6">
      <div className="max-w-6xl w-full mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900">
            PlayGrid DGU
          </span>
          <span className="text-sm text-slate-500">Campus Pickup Sports Network</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left editorial campus panel */}
          <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[340px] lg:min-h-[540px] flex flex-col justify-end">
            {!imgError ? (
              <img
                src="/src/assets/images/campus_sports_ground_1796569674313.jpg"
                alt="University outdoor turf football field and basketball courts at golden hour"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/15" />

            <div className="relative z-10 p-8 sm:p-10 text-white">
              <p className="text-xs font-medium text-emerald-300 tracking-wide">
                DGU Campus Sports · Free Periods · Evenings · Weekends
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance leading-tight">
                Organize campus pickup games in under a minute.
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                Check live player counts across DGU grounds, claim an open spot for your skill level,
                and copy ready-to-share match invites for hostel or batch groups.
              </p>

              <div className="mt-6 pt-6 border-t border-white/15 grid grid-cols-3 gap-4 text-left">
                <div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-white">6</div>
                  <div className="text-xs text-slate-300 mt-0.5">Campus sports</div>
                </div>
                <div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-white">3</div>
                  <div className="text-xs text-slate-300 mt-0.5">Daily play windows</div>
                </div>
                <div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-white">2FA</div>
                  <div className="text-xs text-slate-300 mt-0.5">RFC 6238 TOTP ready</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right auth card */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
            {pending2FAUser ? (
              <div>
                <div className="flex items-center gap-2.5 text-emerald-700 font-medium text-sm">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  <span>Two-Factor Verification Required</span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">
                  Enter your 6-digit code
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Signing in as <span className="font-medium text-slate-900">{pending2FAUser.email}</span>.
                  Open your authenticator app and enter the current verification code.
                </p>

                <form onSubmit={onVerify2FALogin} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="totp-login-code"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Authenticator Code
                    </label>
                    <div className="relative">
                      <KeyRound
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="totp-login-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={loginTotpInput}
                        onChange={(e) => setLoginTotpInput(e.target.value)}
                        placeholder="000000"
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg font-mono tabular-nums text-base tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                        autoFocus
                      />
                    </div>
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                    >
                      Verify &amp; Sign In
                    </button>
                    <button
                      type="button"
                      onClick={onCancel2FA}
                      className="py-2.5 px-4 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors"
                    >
                      Back
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                      authMode === 'login'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                      authMode === 'register'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <h2 className="mt-6 font-display text-2xl font-bold text-slate-900">
                  {authMode === 'login' ? 'Welcome back to campus' : 'Join PlayGrid DGU'}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {authMode === 'login'
                    ? 'Sign in with your student email to view live rosters and join matches.'
                    : 'Set up your student profile to host matches and enable optional 2FA.'}
                </p>

                <form onSubmit={onEmailAuth} className="mt-6 space-y-4">
                  {authMode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-sm font-medium text-slate-700 mb-1.5"
                      >
                        Full Name &amp; Course
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="e.g. Riya Negi (B.Tech CSE)"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Student Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="name@dgu.edu"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="At least 4 characters"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                    />
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  >
                    <span>{authMode === 'login' ? 'Sign In' : 'Create Student Account'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Exploring the pilot? Try a pre-filled student account.
                </span>
                <button
                  type="button"
                  onClick={onDemoLogin}
                  className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Demo Student Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
