import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  RefreshCw,
  LogOut,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { SKILLS, SPORTS, WINDOWS } from '../data/initialGames';
import { PlayWindow, SkillLevel, Sport, UserAccount } from '../types';
import {
  buildOtpAuthUri,
  computeTOTP,
  getTotpSecondsRemaining,
} from '../utils/totp';

interface ProfileViewProps {
  currentUser: UserAccount;
  onUpdateUser: (patch: Partial<UserAccount>) => void;
  onLogout: () => void;
  setupTotpCode: string;
  setSetupTotpCode: (val: string) => void;
  totpStatusMsg: { type: 'ok' | 'err'; text: string } | null;
  copiedSecret: boolean;
  onCopySecret: () => void;
  onEnable2FA: (e: React.FormEvent) => void;
  onDisable2FA: () => void;
  onRegenerateSecret: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  onUpdateUser,
  onLogout,
  setupTotpCode,
  setSetupTotpCode,
  totpStatusMsg,
  copiedSecret,
  onCopySecret,
  onEnable2FA,
  onDisable2FA,
  onRegenerateSecret,
}) => {
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(currentUser.skillLevel);
  const [preferredSports, setPreferredSports] = useState<Sport[]>(currentUser.preferredSports);
  const [playWindows, setPlayWindows] = useState<PlayWindow[]>(currentUser.playWindows);
  const [profileSaved, setProfileSaved] = useState(false);

  // Live TOTP preview helper for testing without an external mobile authenticator
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [liveCode, setLiveCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(getTotpSecondsRemaining());

  useEffect(() => {
    setDisplayName(currentUser.displayName);
    setSkillLevel(currentUser.skillLevel);
    setPreferredSports(currentUser.preferredSports);
    setPlayWindows(currentUser.playWindows);
  }, [currentUser]);

  useEffect(() => {
    if (!showLivePreview) return;
    let mounted = true;

    const tick = async () => {
      const code = await computeTOTP(currentUser.totpSecret);
      if (mounted) {
        setLiveCode(code);
        setSecondsLeft(getTotpSecondsRemaining());
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [showLivePreview, currentUser.totpSecret]);

  const toggleSport = (sport: Sport) => {
    setPreferredSports((prev) =>
      prev.includes(sport) ? prev.filter((s) => s !== sport) : [...prev, sport]
    );
  };

  const toggleWindow = (win: PlayWindow) => {
    setPlayWindows((prev) =>
      prev.includes(win) ? prev.filter((w) => w !== win) : [...prev, win]
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      displayName: displayName.trim() || currentUser.displayName,
      skillLevel,
      preferredSports,
      playWindows,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const otpAuthUri = buildOtpAuthUri(currentUser.email, currentUser.totpSecret);

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Student Profile &amp; Security
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {currentUser.email} · Manage your sports preferences and RFC 6238 two-factor authentication.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Play Preferences */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Play Preferences</h2>
            <p className="mt-1 text-sm text-slate-500">
              Used when you join or host campus matches.
            </p>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-800 mb-1.5">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">Skill Level</label>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {SKILLS.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => setSkillLevel(skill)}
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    skillLevel === skill
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">
              Preferred Sports
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SPORTS.map((sport) => {
                const selected = preferredSports.includes(sport);
                return (
                  <button
                    key={sport}
                    type="button"
                    onClick={() => toggleSport(sport)}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {sport}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">
              Available Windows
            </label>
            <div className="grid grid-cols-3 gap-2">
              {WINDOWS.map((win) => {
                const selected = playWindows.includes(win);
                return (
                  <button
                    key={win}
                    type="button"
                    onClick={() => toggleWindow(win)}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border text-center transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {win}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            {profileSaved ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Preferences saved
              </span>
            ) : (
              <span className="text-xs text-slate-500">Saved locally to this browser</span>
            )}
            <button
              type="submit"
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Save Preferences
            </button>
          </div>
        </form>

        {/* Right: RFC 6238 TOTP Two-Factor Authentication */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Two-Factor Authentication (TOTP)
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Standard RFC 6238 HMAC-SHA1 verification compatible with Google Authenticator and Authy.
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
                currentUser.totpEnabled ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              {currentUser.totpEnabled ? (
                <>
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Enabled</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span>Not enabled</span>
                </>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">Setup Key (Base32 Secret)</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onCopySecret}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 px-2.5 py-1 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
                >
                  {copiedSecret ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Key</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onRegenerateSecret}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 px-2.5 py-1 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Rotate Key</span>
                </button>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-mono text-sm tracking-wider text-slate-900 break-all">
              {currentUser.totpSecret}
            </div>

            <p className="text-xs text-slate-500 break-all">
              Account URI: <span className="font-mono text-slate-700">{otpAuthUri}</span>
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-700">
                Built-in Authenticator Preview (for testing)
              </span>
              <button
                type="button"
                onClick={() => setShowLivePreview((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800"
              >
                {showLivePreview ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hide Code</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Show Live Code</span>
                  </>
                )}
              </button>
            </div>

            {showLivePreview && (
              <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500">Current 6-digit code</div>
                  <div className="font-mono tabular-nums text-lg font-bold tracking-widest text-slate-900">
                    {liveCode || '------'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Refreshes in</div>
                  <div className="font-mono tabular-nums text-sm font-semibold text-slate-800">
                    {secondsLeft}s
                  </div>
                </div>
              </div>
            )}
          </div>

          {totpStatusMsg && (
            <div
              role="status"
              className={`flex items-start gap-2 text-sm rounded-lg p-3 border ${
                totpStatusMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {totpStatusMsg.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{totpStatusMsg.text}</span>
            </div>
          )}

          {!currentUser.totpEnabled ? (
            <form onSubmit={onEnable2FA} className="pt-2 space-y-3">
              <label
                htmlFor="setup-totp-code"
                className="block text-sm font-medium text-slate-800"
              >
                Verify 6-digit code to activate 2FA
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="setup-totp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={setupTotpCode}
                  onChange={(e) => setSetupTotpCode(e.target.value)}
                  placeholder="000000"
                  className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-lg font-mono tabular-nums text-sm tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Enable 2FA
                </button>
              </div>
            </form>
          ) : (
            <div className="pt-2 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-600">
                Your next sign-in will prompt for a 6-digit TOTP code.
              </span>
              <button
                type="button"
                onClick={onDisable2FA}
                className="px-4 py-2 text-sm font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Disable 2FA
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
