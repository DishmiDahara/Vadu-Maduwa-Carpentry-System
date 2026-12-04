import React, { useState } from 'react';
import { ShieldCheck, Lock, User, ArrowRight, ArrowLeft, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function AdminLoginPage({ onLoginSuccess, setActiveTab, sessionExpiredNotice }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await api.login(username.trim(), password);
      if (!data?.token) {
        throw new Error('Authentication server did not return a valid session token.');
      }
      onLoginSuccess(data);
      setActiveTab('admin-dashboard');
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[680px] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-[#FAF4EB] via-[#F4ECE1] to-[#FAF4EB]">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-[#E8DEC8] space-y-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#C68B59] via-[#8B4513] to-[#3D2415]" />

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A6252] hover:text-[#2B190E] transition-colors group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform text-[#8B5E3C]" />
            <span>Return to Website (මුල් පිටුවට)</span>
          </button>
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-[#8B5E3C] border border-amber-200">
            Staff Portal
          </span>
        </div>

        <div className="text-center space-y-2 pt-2">
          <div className="w-16 h-16 bg-[#FAF4EB] text-[#8B5E3C] rounded-2xl flex items-center justify-center mx-auto shadow-inner border border-[#E8DEC8]">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-black font-heading text-[#2B190E]">Admin Management Portal</h2>
          <p className="text-xs text-[#7A6252]">වඩු මඩුව | Carpentry Workshop Control Panel</p>
        </div>

        {sessionExpiredNotice && !error && (
          <div
            role="alert"
            className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-xl text-xs font-semibold flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>Your admin session expired. Please sign in again to continue.</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold animate-shake flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="block text-xs font-bold text-[#2B190E] uppercase tracking-wider mb-1">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#7A6252] absolute left-3.5 top-3.5" />
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8DEC8] focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/20 outline-none text-sm font-medium bg-[#FAF4EB]/30"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold text-[#2B190E] uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7A6252] absolute left-3.5 top-3.5" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E8DEC8] focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/20 outline-none text-sm font-medium bg-[#FAF4EB]/30"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 p-1 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2B190E] hover:bg-[#3D2415] text-white py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In To Dashboard'}</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </button>
        </form>
      </div>
    </div>
  );
}
