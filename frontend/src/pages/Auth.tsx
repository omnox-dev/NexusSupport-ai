import React, { useState } from 'react';
import { apiService, SIMULATOR_CREDENTIALS } from '../services/api';
import { KeyRound, Mail, UserPlus, LogIn, ArrowRight } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (user: any) => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const { user } = await apiService.login(username, password);
        onAuthSuccess(user);
      } else {
        await apiService.register(username, email, password, role);
        // Auto-login after registration
        const { user } = await apiService.login(username, password);
        onAuthSuccess(user);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (roleType: 'ADMIN' | 'AGENT' | 'CUSTOMER') => {
    setError('');
    setLoading(true);
    const creds = SIMULATOR_CREDENTIALS[roleType];
    try {
      const { user } = await apiService.login(creds.username, creds.password);
      onAuthSuccess(user);
    } catch (err) {
      setError(`Failed to perform simulator login for ${roleType}. Ensure migrations and seeds ran successfully.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-darkBg relative overflow-hidden px-4">
      {/* Background neon glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-white/5 relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-600/10 border border-indigo-500/20 rounded-xl mb-4 text-indigo-400">
            <KeyRound size={28} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-200 to-indigo-400 bg-clip-text text-transparent">
            NexusSupport AI
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            AI-Driven Ticketing Console & Agent Copilot
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <LogIn size={18} />
              </span>
              <input
                type="text"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                placeholder="e.g. johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                    placeholder="e.g. john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Register Role
                </label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl border border-white/5 bg-darkSurface text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="CUSTOMER">Customer (User)</option>
                  <option value="AGENT">Support Agent</option>
                  <option value="ADMIN">System Administrator</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <KeyRound size={18} />
              </span>
              <input
                type="password"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-medium rounded-xl text-sm flex items-center justify-center gap-2 transition-all"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
            ) : isLogin ? (
              <>
                Sign In <ArrowRight size={16} />
              </>
            ) : (
              <>
                Register Account <UserPlus size={16} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-500">
          {isLogin ? (
            <span>
              Don't have an account?{' '}
              <button onClick={() => setIsLogin(false)} className="text-indigo-400 hover:underline">
                Register here
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button onClick={() => setIsLogin(true)} className="text-indigo-400 hover:underline">
                Sign In here
              </button>
            </span>
          )}
        </div>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/5"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-darkCard px-3 text-gray-500">Quick Access (Simulator)</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleQuickLogin('CUSTOMER')}
            disabled={loading}
            className="py-2.5 px-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/10 rounded-xl text-[11px] font-medium transition-all text-center"
          >
            Customer
          </button>
          <button
            onClick={() => handleQuickLogin('AGENT')}
            disabled={loading}
            className="py-2.5 px-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/10 rounded-xl text-[11px] font-medium transition-all text-center"
          >
            Agent (John)
          </button>
          <button
            onClick={() => handleQuickLogin('ADMIN')}
            disabled={loading}
            className="py-2.5 px-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/10 rounded-xl text-[11px] font-medium transition-all text-center"
          >
            Admin (Sarah)
          </button>
        </div>
      </div>
    </div>
  );
}
