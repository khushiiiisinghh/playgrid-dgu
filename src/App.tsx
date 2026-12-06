import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, RotateCcw } from 'lucide-react';
import { AuthView } from './components/AuthView';
import { CreateGameView } from './components/CreateGameView';
import { FeedbackModal } from './components/FeedbackModal';
import { GameCard } from './components/GameCard';
import { ProfileView } from './components/ProfileView';
import {
  INITIAL_GAMES,
  SKILLS,
  SPORTS,
  STORAGE_KEYS,
  WINDOWS,
} from './data/initialGames';
import {
  PilotFeedback,
  PlayWindow,
  SkillLevel,
  Sport,
  SportGame,
  UserAccount,
} from './types';
import { generateBase32Secret, verifyTOTPCode } from './utils/totp';

type ActiveTab = 'feed' | 'create' | 'mygames' | 'profile';

export default function App() {
  // --- PERSISTED STATE ---
  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      return saved ? (JSON.parse(saved) as UserAccount[]) : [];
    } catch {
      return [];
    }
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEYS.SESSION);
  });

  const [games, setGames] = useState<SportGame[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GAMES);
      return saved ? (JSON.parse(saved) as SportGame[]) : INITIAL_GAMES;
    } catch {
      return INITIAL_GAMES;
    }
  });

  const [feedbackList, setFeedbackList] = useState<PilotFeedback[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FEEDBACK);
      return saved ? (JSON.parse(saved) as PilotFeedback[]) : [];
    } catch {
      return [];
    }
  });

  // --- AUTH UI STATE ---
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [pending2FAUser, setPending2FAUser] = useState<UserAccount | null>(null);
  const [loginTotpInput, setLoginTotpInput] = useState('');

  // --- NAVIGATION & FILTERS ---
  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSport, setFilterSport] = useState<Sport | 'All'>('All');
  const [filterSkill, setFilterSkill] = useState<SkillLevel | 'All'>('All');
  const [filterWindow, setFilterWindow] = useState<PlayWindow | 'All'>('All');
  const [onlyAlmostFull, setOnlyAlmostFull] = useState(false);

  // --- CREATE GAME FORM ---
  const [newSport, setNewSport] = useState<Sport>('Football');
  const [newSkill, setNewSkill] = useState<SkillLevel>('Intermediate');
  const [newWindow, setNewWindow] = useState<PlayWindow>('Evenings');
  const [newDateTime, setNewDateTime] = useState('Today, 5:30 PM (Evening)');
  const [newLocation, setNewLocation] = useState('DGU Main Ground');
  const [newTotalPlayers, setNewTotalPlayers] = useState(6);
  const [newNote, setNewNote] = useState('');

  // --- 2FA SETUP IN PROFILE ---
  const [setupTotpCode, setSetupTotpCode] = useState('');
  const [totpStatusMsg, setTotpStatusMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // --- CLIPBOARD & FEEDBACK MODAL ---
  const [copiedGameId, setCopiedGameId] = useState<string | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [fbRating, setFbRating] = useState(5);
  const [fbReuse, setFbReuse] = useState<'Yes, definitely' | 'Maybe' | 'No'>(
    'Yes, definitely'
  );
  const [fbComment, setFbComment] = useState('');
  const [fbSubmitted, setFbSubmitted] = useState(false);

  // --- STORAGE SYNC ---
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(STORAGE_KEYS.SESSION, currentUserId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
  }, [games]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FEEDBACK, JSON.stringify(feedbackList));
  }, [feedbackList]);

  const currentUser = useMemo(
    () => accounts.find((a) => a.id === currentUserId) || null,
    [accounts, currentUserId]
  );

  const updateCurrentUser = (patch: Partial<UserAccount>) => {
    if (!currentUser) return;
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === currentUser.id ? { ...acc, ...patch } : acc))
    );
  };

  // --- AUTH HANDLERS ---
  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const trimmedEmail = emailInput.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAuthError('Please enter a valid student email address.');
      return;
    }
    if (passwordInput.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }

    if (authMode === 'register') {
      if (accounts.some((a) => a.email === trimmedEmail)) {
        setAuthError('An account with this email already exists. Switch to Sign In.');
        return;
      }
      const newAcc: UserAccount = {
        id: 'stu-' + Date.now(),
        email: trimmedEmail,
        password: passwordInput,
        displayName: nameInput.trim() || trimmedEmail.split('@')[0],
        preferredSports: ['Football', 'Badminton'],
        skillLevel: 'Intermediate',
        playWindows: ['Evenings'],
        totpEnabled: false,
        totpSecret: generateBase32Secret(),
      };
      setAccounts((prev) => [...prev, newAcc]);
      setCurrentUserId(newAcc.id);
      setPasswordInput('');
      setActiveTab('feed');
      return;
    }

    const existing = accounts.find((a) => a.email === trimmedEmail);
    if (!existing || existing.password !== passwordInput) {
      setAuthError('Invalid email or password. Create an account or try the demo student login.');
      return;
    }

    if (existing.totpEnabled) {
      setPending2FAUser(existing);
      setLoginTotpInput('');
      setPasswordInput('');
      return;
    }

    setCurrentUserId(existing.id);
    setPasswordInput('');
    setActiveTab('feed');
  };

  const handleVerify2FALogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pending2FAUser) return;
    setAuthError('');

    const isValid = await verifyTOTPCode(pending2FAUser.totpSecret, loginTotpInput);
    if (!isValid) {
      setAuthError('Invalid or expired 6-digit code. Check your authenticator and try again.');
      return;
    }

    setCurrentUserId(pending2FAUser.id);
    setPending2FAUser(null);
    setLoginTotpInput('');
    setActiveTab('feed');
  };

  const handleDemoLogin = () => {
    setAuthError('');
    const demoEmail = 'riya.negi@dgu.edu';
    const existingDemo = accounts.find((a) => a.email === demoEmail);
    if (existingDemo) {
      setCurrentUserId(existingDemo.id);
      setPending2FAUser(null);
      setActiveTab('feed');
      return;
    }

    const demoAcc: UserAccount = {
      id: 'stu-demo-dgu',
      email: demoEmail,
      password: 'demo-student-password',
      displayName: 'Riya Negi (B.Tech CSE)',
      preferredSports: ['Badminton', 'Football', 'Basketball'],
      skillLevel: 'Intermediate',
      playWindows: ['Free Periods', 'Evenings'],
      totpEnabled: false,
      totpSecret: generateBase32Secret(),
    };
    setAccounts((prev) => [...prev, demoAcc]);
    setCurrentUserId(demoAcc.id);
    setPending2FAUser(null);
    setActiveTab('feed');
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setPending2FAUser(null);
    setTotpStatusMsg(null);
    setSetupTotpCode('');
  };

  // --- 2FA SETUP HANDLERS ---
  const handleCopySecret = async () => {
    if (!currentUser) return;
    try {
      await navigator.clipboard.writeText(currentUser.totpSecret);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setTotpStatusMsg(null);

    const valid = await verifyTOTPCode(currentUser.totpSecret, setupTotpCode);
    if (!valid) {
      setTotpStatusMsg({
        type: 'err',
        text: 'That 6-digit code did not match. Confirm the current code from your authenticator or live preview.',
      });
      return;
    }

    updateCurrentUser({ totpEnabled: true });
    setSetupTotpCode('');
    setTotpStatusMsg({
      type: 'ok',
      text: 'Two-factor authentication is now active on your account.',
    });
  };

  const handleDisable2FA = () => {
    updateCurrentUser({ totpEnabled: false });
    setTotpStatusMsg({
      type: 'ok',
      text: 'Two-factor authentication has been turned off.',
    });
  };

  const handleRegenerateSecret = () => {
    updateCurrentUser({
      totpSecret: generateBase32Secret(),
      totpEnabled: false,
    });
    setSetupTotpCode('');
    setTotpStatusMsg({
      type: 'ok',
      text: 'Generated a fresh setup key. Verify a new 6-digit code to re-enable 2FA.',
    });
  };

  // --- GAME ACTIONS ---
  const handleJoinOrLeave = (gameId: string) => {
    if (!currentUser) return;
    setGames((prev) =>
      prev.map((game) => {
        if (game.id !== gameId) return game;
        const alreadyIn = game.roster.some((p) => p.id === currentUser.id);
        if (alreadyIn) {
          return {
            ...game,
            roster: game.roster.filter((p) => p.id !== currentUser.id),
          };
        }
        if (game.roster.length >= game.totalPlayers) return game;
        return {
          ...game,
          roster: [
            ...game.roster,
            {
              id: currentUser.id,
              name: currentUser.displayName,
              skill: currentUser.skillLevel,
            },
          ],
        };
      })
    );
  };

  const handleDeleteGame = (gameId: string) => {
    if (!currentUser) return;
    setGames((prev) =>
      prev.filter((g) => !(g.id === gameId && g.hostId === currentUser.id))
    );
  };

  const handleCopyInvite = async (game: SportGame) => {
    const spotsLeft = Math.max(0, game.totalPlayers - game.roster.length);
    const inviteText = [
      `PlayGrid DGU · ${game.sport} (${game.skillLevel})`,
      `When: ${game.dateTimeLabel}`,
      `Where: ${game.location}`,
      `Roster: ${game.roster.length}/${game.totalPlayers} (${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left)`,
      game.note ? `Note: ${game.note}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(inviteText);
    } catch {
      // Fallback if clipboard API is unavailable
    }
    setCopiedGameId(game.id);
    setTimeout(() => {
      setCopiedGameId((prev) => (prev === game.id ? null : prev));
    }, 2000);
  };

  const handleCreateGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const newGame: SportGame = {
      id: 'g-' + Date.now(),
      sport: newSport,
      skillLevel: newSkill,
      timeWindow: newWindow,
      dateTimeLabel: newDateTime.trim() || 'Today, 5:30 PM',
      location: newLocation.trim() || 'DGU Main Ground',
      totalPlayers: Math.max(2, newTotalPlayers),
      roster: [
        {
          id: currentUser.id,
          name: currentUser.displayName,
          skill: currentUser.skillLevel,
        },
      ],
      hostId: currentUser.id,
      hostName: currentUser.displayName,
      note: newNote.trim(),
      createdAt: Date.now(),
    };

    setGames((prev) => [newGame, ...prev]);
    setNewNote('');
    setActiveTab('feed');
  };

  // --- FEEDBACK HANDLER ---
  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const entry: PilotFeedback = {
      id: 'fb-' + Date.now(),
      userEmail: currentUser.email,
      rating: fbRating,
      wouldUseAgain: fbReuse,
      comment: fbComment.trim(),
      timestamp: new Date().toLocaleDateString(),
    };

    setFeedbackList((prev) => [entry, ...prev]);
    setFbComment('');
    setFbSubmitted(true);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setFilterSport('All');
    setFilterSkill('All');
    setFilterWindow('All');
    setOnlyAlmostFull(false);
  };

  // --- FILTERED GAMES & SUMMARY METRICS ---
  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((game) => {
      if (filterSport !== 'All' && game.sport !== filterSport) return false;
      if (filterSkill !== 'All' && game.skillLevel !== filterSkill) return false;
      if (filterWindow !== 'All' && game.timeWindow !== filterWindow) return false;

      const spotsLeft = game.totalPlayers - game.roster.length;
      if (onlyAlmostFull && (spotsLeft <= 0 || spotsLeft > 2)) return false;

      if (q) {
        const haystack =
          `${game.sport} ${game.location} ${game.hostName} ${game.note} ${game.dateTimeLabel}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [games, searchQuery, filterSport, filterSkill, filterWindow, onlyAlmostFull]);

  const feedStats = useMemo(() => {
    const totalOpenSpots = games.reduce(
      (sum, g) => sum + Math.max(0, g.totalPlayers - g.roster.length),
      0
    );
    const almostFullCount = games.filter((g) => {
      const left = g.totalPlayers - g.roster.length;
      return left > 0 && left <= 2;
    }).length;
    const userCount = currentUser
      ? games.filter((g) => g.roster.some((p) => p.id === currentUser.id)).length
      : 0;

    return {
      totalGames: games.length,
      totalOpenSpots,
      almostFullCount,
      userCount,
    };
  }, [games, currentUser]);

  const hostedGames = useMemo(
    () => (currentUser ? games.filter((g) => g.hostId === currentUser.id) : []),
    [games, currentUser]
  );

  const joinedGames = useMemo(
    () =>
      currentUser
        ? games.filter(
            (g) =>
              g.hostId !== currentUser.id &&
              g.roster.some((p) => p.id === currentUser.id)
          )
        : [],
    [games, currentUser]
  );

  // --- AUTH GATE ---
  if (!currentUser) {
    return (
      <AuthView
        authMode={authMode}
        setAuthMode={(mode) => {
          setAuthMode(mode);
          setAuthError('');
        }}
        emailInput={emailInput}
        setEmailInput={setEmailInput}
        passwordInput={passwordInput}
        setPasswordInput={setPasswordInput}
        nameInput={nameInput}
        setNameInput={setNameInput}
        authError={authError}
        pending2FAUser={pending2FAUser}
        loginTotpInput={loginTotpInput}
        setLoginTotpInput={setLoginTotpInput}
        onEmailAuth={handleEmailAuth}
        onVerify2FALogin={handleVerify2FALogin}
        onCancel2FA={() => {
          setPending2FAUser(null);
          setLoginTotpInput('');
          setAuthError('');
        }}
        onDemoLogin={handleDemoLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded"
          >
            PlayGrid DGU
          </button>

          {/* Zone 2: Single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'feed'
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Match Feed
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mygames')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'mygames'
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              My Schedule
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'profile'
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setFbSubmitted(false);
                setShowFeedbackModal(true);
              }}
              className="py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Feedback
            </button>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('create')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Host Match</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-100 px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto text-xs font-medium"
        >
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className={`py-1 whitespace-nowrap shrink-0 ${
              activeTab === 'feed' ? 'text-emerald-700 font-semibold' : 'text-slate-600'
            }`}
          >
            Match Feed
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mygames')}
            className={`py-1 whitespace-nowrap shrink-0 ${
              activeTab === 'mygames' ? 'text-emerald-700 font-semibold' : 'text-slate-600'
            }`}
          >
            My Schedule
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`py-1 whitespace-nowrap shrink-0 ${
              activeTab === 'profile' ? 'text-emerald-700 font-semibold' : 'text-slate-600'
            }`}
          >
            Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setFbSubmitted(false);
              setShowFeedbackModal(true);
            }}
            className="py-1 whitespace-nowrap shrink-0 text-slate-600"
          >
            Feedback
          </button>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        {activeTab === 'feed' && (
          <div className="space-y-8">
            {/* Page Header + 4-column Campus Summary Strip */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                    Campus Pickup Matches
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Signed in as <span className="font-medium text-slate-900">{currentUser.displayName}</span>
                    {' · '}
                    <span>{currentUser.skillLevel}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-xl p-5">
                <div className="pr-4 lg:border-r lg:border-slate-100">
                  <div className="text-xs font-medium text-slate-500">Active Matches</div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-slate-900">
                    {feedStats.totalGames}
                  </div>
                </div>
                <div className="pr-4 lg:border-r lg:border-slate-100">
                  <div className="text-xs font-medium text-slate-500">Open Roster Spots</div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-700">
                    {feedStats.totalOpenSpots}
                  </div>
                </div>
                <div className="pr-4 lg:border-r lg:border-slate-100">
                  <div className="text-xs font-medium text-slate-500">Needs 1–2 Players</div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-amber-700">
                    {feedStats.almostFullCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Your Joined Matches</div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-slate-900">
                    {feedStats.userCount}
                  </div>
                </div>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-5 relative">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search venue, sport, host, or notes..."
                    aria-label="Search matches"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    aria-label="Filter by skill level"
                    value={filterSkill}
                    onChange={(e) => setFilterSkill(e.target.value as SkillLevel | 'All')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="All">All Skill Levels</option>
                    {SKILLS.map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <select
                    aria-label="Filter by play window"
                    value={filterWindow}
                    onChange={(e) => setFilterWindow(e.target.value as PlayWindow | 'All')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="All">All Windows</option>
                    {WINDOWS.map((win) => (
                      <option key={win} value={win}>
                        {win}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setOnlyAlmostFull((prev) => !prev)}
                    className={`w-full py-2 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      onlyAlmostFull
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Needs 1–2 Players
                  </button>
                </div>
              </div>

              {/* Sport segmented filter */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setFilterSport('All')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      filterSport === 'All'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Sports
                  </button>
                  {SPORTS.map((sport) => (
                    <button
                      key={sport}
                      type="button"
                      onClick={() => setFilterSport(sport)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        filterSport === sport
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sport}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="tabular-nums">
                    Showing {filteredGames.length} of {games.length} matches
                  </span>
                  {(searchQuery ||
                    filterSport !== 'All' ||
                    filterSkill !== 'All' ||
                    filterWindow !== 'All' ||
                    onlyAlmostFull) && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Game Feed Grid */}
            {filteredGames.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  No matches match these filters
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                  Try widening your sport or time window filters, or host a new match for DGU players to join.
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('create')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Host a Match
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    currentUser={currentUser}
                    copiedGameId={copiedGameId}
                    onJoinOrLeave={handleJoinOrLeave}
                    onDeleteGame={handleDeleteGame}
                    onCopyInvite={handleCopyInvite}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'create' && (
          <CreateGameView
            newSport={newSport}
            setNewSport={setNewSport}
            newSkill={newSkill}
            setNewSkill={setNewSkill}
            newWindow={newWindow}
            setNewWindow={setNewWindow}
            newDateTime={newDateTime}
            setNewDateTime={setNewDateTime}
            newLocation={newLocation}
            setNewLocation={setNewLocation}
            newTotalPlayers={newTotalPlayers}
            setNewTotalPlayers={setNewTotalPlayers}
            newNote={newNote}
            setNewNote={setNewNote}
            onCreateGame={handleCreateGame}
            onCancel={() => setActiveTab('feed')}
          />
        )}

        {activeTab === 'mygames' && (
          <section className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  My Match Schedule
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Track matches you are hosting and rosters you have joined across campus.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Host New Match
              </button>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900 tabular-nums">
                Hosting ({hostedGames.length})
              </h2>
              {hostedGames.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                  <p className="text-sm text-slate-600">
                    You are not hosting any upcoming matches right now.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('create')}
                    className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Host a Match
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {hostedGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      currentUser={currentUser}
                      copiedGameId={copiedGameId}
                      onJoinOrLeave={handleJoinOrLeave}
                      onDeleteGame={handleDeleteGame}
                      onCopyInvite={handleCopyInvite}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4 pt-2">
              <h2 className="font-display text-lg font-bold text-slate-900 tabular-nums">
                Joined Matches ({joinedGames.length})
              </h2>
              {joinedGames.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                  <p className="text-sm text-slate-600">
                    You haven&apos;t joined any matches yet. Browse the feed to claim an open spot.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('feed')}
                    className="mt-4 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-medium rounded-lg transition-colors"
                  >
                    Browse Match Feed
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {joinedGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      currentUser={currentUser}
                      copiedGameId={copiedGameId}
                      onJoinOrLeave={handleJoinOrLeave}
                      onDeleteGame={handleDeleteGame}
                      onCopyInvite={handleCopyInvite}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            onUpdateUser={updateCurrentUser}
            onLogout={handleLogout}
            setupTotpCode={setupTotpCode}
            setSetupTotpCode={setSetupTotpCode}
            totpStatusMsg={totpStatusMsg}
            copiedSecret={copiedSecret}
            onCopySecret={handleCopySecret}
            onEnable2FA={handleEnable2FA}
            onDisable2FA={handleDisable2FA}
            onRegenerateSecret={handleRegenerateSecret}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>PlayGrid DGU · Student Pickup Sports Organizer</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setFbSubmitted(false);
                setShowFeedbackModal(true);
              }}
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              Share Pilot Feedback
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </footer>

      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        fbRating={fbRating}
        setFbRating={setFbRating}
        fbReuse={fbReuse}
        setFbReuse={setFbReuse}
        fbComment={fbComment}
        setFbComment={setFbComment}
        fbSubmitted={fbSubmitted}
        onSubmit={handleSubmitFeedback}
        feedbackList={feedbackList}
      />
    </div>
  );
}
