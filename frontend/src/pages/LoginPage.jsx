import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Activity, Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('MSME');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        const res = await register(email, password, role);
        if (res.success) {
          redirectUser(role);
        }
      } else {
        const res = await login(email, password);
        if (res.success) {
          redirectUser(res.user.role);
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const redirectUser = (userRole) => {
    if (userRole === 'MSME') navigate('/msme');
    else if (userRole === 'BANK_OFFICER') navigate('/bank');
    else if (userRole === 'ADMIN') navigate('/admin');
  };

  // Quick seed logins for judges
  const prefillCredentials = (selectedRole) => {
    setError('');
    if (selectedRole === 'MSME') {
      setEmail('owner@trustiq.com');
      setPassword('password123');
      setRole('MSME');
    } else if (selectedRole === 'BANK_OFFICER') {
      setEmail('banker@trustiq.com');
      setPassword('password123');
      setRole('BANK_OFFICER');
    } else if (selectedRole === 'ADMIN') {
      setEmail('admin@trustiq.com');
      setPassword('password123');
      setRole('ADMIN');
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-zinc-100 flex items-center justify-center p-6 overflow-hidden">
      {/* Decorative Glow elements */}
      <div className="absolute top-[20%] left-[20%] w-[350px] h-[350px] bg-accent-cyan/10 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[20%] w-[350px] h-[350px] bg-accent-violet/10 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-card rounded-2xl p-8 border-zinc-800/80 shadow-glow-cyan/5 z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-accent-cyan/10 p-2.5 rounded-lg border border-accent-cyan/30 mb-3 cursor-pointer" onClick={() => navigate('/')}>
            <Activity className="h-6 w-6 text-accent-cyan" />
          </div>
          <h2 className="font-outfit font-extrabold text-2xl tracking-tight text-zinc-100">
            {isRegister ? 'Create Account' : 'Welcome to TrustIQ'}
          </h2>
          <p className="text-zinc-500 text-sm mt-1 font-light">
            {isRegister ? 'Sign up to build your alternate credit score' : 'Access your alternate financial intelligence console'}
          </p>
        </div>

        {/* Demo Fast Login Buttons for Judges */}
        {!isRegister && (
          <div className="mb-6 border-b border-zinc-800 pb-5">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest block text-center mb-3">
              ⚡ Demo Accounts (One-Click)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => prefillCredentials('MSME')}
                className="px-2 py-2 text-xs font-medium bg-zinc-900 border border-zinc-800 hover:border-accent-cyan text-zinc-300 rounded-lg transition-all"
              >
                MSME Owner
              </button>
              <button
                type="button"
                onClick={() => prefillCredentials('BANK_OFFICER')}
                className="px-2 py-2 text-xs font-medium bg-zinc-900 border border-zinc-800 hover:border-accent-indigo text-zinc-300 rounded-lg transition-all"
              >
                Bank Officer
              </button>
              <button
                type="button"
                onClick={() => prefillCredentials('ADMIN')}
                className="px-2 py-2 text-xs font-medium bg-zinc-900 border border-zinc-800 hover:border-accent-violet text-zinc-300 rounded-lg transition-all"
              >
                Admin
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@business.com"
              className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 pr-10 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Your Workspace Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
              >
                <option value="MSME">MSME Owner / Business Founder</option>
                <option value="BANK_OFFICER">Bank Loan Officer / Underwriter</option>
                <option value="ADMIN">System Administrator</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-accent-cyan to-accent-teal text-background font-semibold rounded-lg hover:shadow-glow-cyan transition-all mt-6 text-sm"
          >
            {loading ? 'Processing...' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-xs text-zinc-500 hover:text-accent-cyan font-medium transition-all"
          >
            {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
