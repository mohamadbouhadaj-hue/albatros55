import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { DollarSign, Mail, Lock, LogIn, UserPlus, AlertCircle, Loader2, Shield, Database, Users, BarChart3 } from 'lucide-react';

export function AuthPage() {
  const { signUp, login, isFirebase } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        await signUp(email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred';
      // Friendly Firebase error messages
      if (msg.includes('auth/email-already-in-use')) {
        setError('An account with this email already exists.');
      } else if (msg.includes('auth/wrong-password') || msg.includes('auth/user-not-found') || msg.includes('auth/invalid-credential')) {
        setError('Invalid email or password.');
      } else if (msg.includes('auth/too-many-requests')) {
        setError('Too many attempts. Please try again later.');
      } else if (msg.includes('auth/weak-password')) {
        setError('Password is too weak. Use at least 6 characters.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-5xl flex flex-col lg:flex-row gap-8 items-center">
        {/* Left: Branding / Info */}
        <div className="flex-1 text-white space-y-8 text-center lg:text-left">
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <div className="bg-gradient-to-br from-emerald-400 to-blue-500 p-3 rounded-2xl shadow-lg shadow-emerald-500/20">
              <DollarSign size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Financial Tracker</h1>
              <p className="text-sm text-blue-300/80">SaaS Edition</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl lg:text-4xl font-extrabold leading-tight">
              Track Your
              <span className="bg-gradient-to-r from-emerald-400 to-blue-400 text-transparent bg-clip-text"> $1,000 Goal</span>
            </h2>
            <p className="text-blue-200/70 max-w-md mx-auto lg:mx-0">
              Professional financial performance tracking for landing pages & e-commerce businesses. 
              Your data is private, secure, and always accessible.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 space-y-2">
              <Shield size={20} className="text-emerald-400" />
              <p className="text-sm font-semibold">Secure</p>
              <p className="text-xs text-blue-200/60">Private per-user data isolation</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 space-y-2">
              <Database size={20} className="text-blue-400" />
              <p className="text-sm font-semibold">Persistent</p>
              <p className="text-xs text-blue-200/60">Data saved permanently</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 space-y-2">
              <BarChart3 size={20} className="text-purple-400" />
              <p className="text-sm font-semibold">Analytics</p>
              <p className="text-xs text-blue-200/60">Auto charts & summaries</p>
            </div>
          </div>

          {!isFirebase && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 max-w-lg mx-auto lg:mx-0">
              <div className="flex items-start gap-2">
                <AlertCircle size={16} className="text-amber-400 mt-0.5 shrink-0" />
                <div className="text-xs text-amber-200/80 space-y-1">
                  <p className="font-semibold text-amber-300">Demo Mode — Local Authentication</p>
                  <p>
                    Firebase is not configured. Accounts are stored locally in your browser. 
                    To enable real cloud auth & database, add your Firebase config to environment variables.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Auth Form */}
        <div className="w-full max-w-md">
          <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/20 overflow-hidden">
            {/* Tab Toggle */}
            <div className="flex border-b border-white/10">
              <button
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                  mode === 'login'
                    ? 'text-white bg-white/[0.05] border-b-2 border-blue-400'
                    : 'text-blue-300/50 hover:text-blue-300/80'
                }`}
              >
                <LogIn size={16} />
                Sign In
              </button>
              <button
                onClick={() => { setMode('signup'); setError(''); }}
                className={`flex-1 py-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                  mode === 'signup'
                    ? 'text-white bg-white/[0.05] border-b-2 border-emerald-400'
                    : 'text-blue-300/50 hover:text-blue-300/80'
                }`}
              >
                <UserPlus size={16} />
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="text-center space-y-1">
                <h3 className="text-lg font-bold text-white">
                  {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
                </h3>
                <p className="text-xs text-blue-300/60">
                  {mode === 'login'
                    ? 'Sign in to access your financial data'
                    : 'Get started with your private financial tracker'}
                </p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 flex items-start gap-2">
                  <AlertCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-red-300">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-blue-200/70 mb-1.5 block">Email Address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/40" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-white placeholder-blue-300/30 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-blue-200/70 mb-1.5 block">Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/40" />
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-white placeholder-blue-300/30 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    />
                  </div>
                </div>

                {mode === 'signup' && (
                  <div>
                    <label className="text-xs font-medium text-blue-200/70 mb-1.5 block">Confirm Password</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/40" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Repeat your password"
                        className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-white placeholder-blue-300/30 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all shadow-lg ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 shadow-blue-500/25'
                    : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-emerald-500/25'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : mode === 'login' ? (
                  <LogIn size={18} />
                ) : (
                  <UserPlus size={18} />
                )}
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>

              <div className="flex items-center gap-3 text-xs text-blue-300/40 pt-2">
                <Users size={13} />
                <span>
                  {isFirebase
                    ? 'Secured by Firebase Authentication & Firestore'
                    : 'Local mode — data isolated per account in browser storage'}
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
