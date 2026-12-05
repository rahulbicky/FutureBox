import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User as UserIcon, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FutureBoxLogo } from '../components/Illustrations';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080F24] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute top-1/4 left-1/4 w-96 h-96 bg-[#8B5CF6]/15 rounded-full blur-[120px]" />
      <div className="glass-card rounded-3xl p-8 sm:p-10 w-full max-w-md relative z-10 shadow-glow-purple">
        <Link to="/" className="flex items-center gap-3 mb-7">
          <FutureBoxLogo size={36} />
          <div>
            <div className="text-xl font-bold text-white">
              Future<span className="text-[#8B5CF6]">Box</span>
            </div>
            <div className="text-xs text-[#94A3B8]">Preserve today. Unlock tomorrow.</div>
          </div>
        </Link>

        <h1 className="text-2xl font-bold text-white">Welcome back</h1>
        <p className="text-sm text-[#94A3B8] mt-1">Sign in to access your sealed time capsules.</p>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-10 pr-4 py-3 text-sm text-white placeholder-[#64748B]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-10 pr-11 py-3 text-sm text-white placeholder-[#64748B]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gradient w-full py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#94A3B8]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-[#22D3EE] hover:underline font-medium">
            Create one now
          </Link>
        </p>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPw) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(displayName.trim(), email.trim(), password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080F24] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#22D3EE]/12 rounded-full blur-[120px]" />
      <div className="glass-card rounded-3xl p-8 sm:p-10 w-full max-w-md relative z-10 shadow-glow-purple">
        <Link to="/" className="flex items-center gap-3 mb-7">
          <FutureBoxLogo size={36} />
          <div>
            <div className="text-xl font-bold text-white">
              Future<span className="text-[#8B5CF6]">Box</span>
            </div>
            <div className="text-xs text-[#94A3B8]">Preserve today. Unlock tomorrow.</div>
          </div>
        </Link>

        <h1 className="text-2xl font-bold text-white">Create your vault</h1>
        <p className="text-sm text-[#94A3B8] mt-1">Start sealing memories for your future self.</p>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">Full Name</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Rahul Kumar"
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-10 pr-4 py-3 text-sm text-white placeholder-[#64748B]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-10 pr-4 py-3 text-sm text-white placeholder-[#64748B]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-10 pr-11 py-3 text-sm text-white placeholder-[#64748B]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-10 pr-4 py-3 text-sm text-white placeholder-[#64748B]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gradient w-full py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? 'Creating Vault...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#94A3B8]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#22D3EE] hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
