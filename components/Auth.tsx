
import React, { useState } from 'react';
import { User } from '../types';
import { OWNER_PHONE, OWNER_PASS } from '../constants';
import { AppLogo } from './Sidebar';

interface AuthProps {
  onLogin: (user: User) => void;
}

interface StoredUser {
  phone: string;
  password: string;
  name: string;
  avatarUrl?: string;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const getRegisteredUsers = (): StoredUser[] => {
    const data = localStorage.getItem('eduverse-registered-users');
    return data ? JSON.parse(data) : [];
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const users = getRegisteredUsers();
      const isOwner = phone === OWNER_PHONE;

      if (isOwner && password === OWNER_PASS) {
        const ownerRecord = users.find(u => u.phone === phone);
        onLogin({ 
          phone, 
          name: ownerRecord?.name || name || 'Eduverse Admin', 
          avatarUrl: ownerRecord?.avatarUrl,
          isLoggedIn: true, 
          isDeveloper: true 
        });
        return;
      }

      if (mode === 'signup') {
        if (users.find(u => u.phone === phone)) {
          setError('Number already registered.');
          setLoading(false);
          return;
        }
        const newUser: StoredUser = { phone, password, name };
        const updatedUsers = [...users, newUser];
        localStorage.setItem('eduverse-registered-users', JSON.stringify(updatedUsers));
        onLogin({ phone, name, isLoggedIn: true, isDeveloper: false });
      } else {
        const existingUser = users.find(u => u.phone === phone && u.password === password);
        if (existingUser) {
          onLogin({ 
            phone: existingUser.phone, 
            name: existingUser.name, 
            avatarUrl: existingUser.avatarUrl,
            isLoggedIn: true, 
            isDeveloper: false 
          });
        } else {
          setError('Invalid login details.');
          setLoading(false);
        }
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#fcfdfe] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-100 rounded-full blur-[140px] opacity-40"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-100 rounded-full blur-[140px] opacity-40"></div>

      <div className="w-full max-w-md bg-white/80 backdrop-blur-2xl rounded-[4rem] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.08)] p-14 border border-white relative z-10 animate-in fade-in zoom-in duration-1000">
        <div className="text-center flex flex-col items-center mb-12">
          <AppLogo className="w-56 h-56" />
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-400 via-indigo-600 to-slate-600 tracking-tighter mb-2">
            Eduverse
          </h1>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.5em] mb-6">Study Ecosystem</p>
          <p className="text-slate-500 font-semibold text-sm max-w-[250px] mx-auto leading-relaxed">
            {mode === 'login' ? 'Continue your global educational journey.' : 'Unlock the ultimate student workspace.'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-5">
          {mode === 'signup' && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2 ml-1">Student Name</label>
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 transition-all text-slate-800 font-bold"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2 ml-1">Mobile Access</label>
            <div className="flex gap-2">
              <div className="flex items-center justify-center w-20 bg-slate-50 border border-slate-100 rounded-3xl text-slate-400 font-black">+91</div>
              <input
                type="tel"
                required
                placeholder="10 Digits"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="flex-1 px-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 transition-all text-slate-800 font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2 ml-1">Security PIN</label>
            <input
              type="password"
              required
              placeholder="••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 transition-all text-slate-800 font-bold tracking-[0.5em]"
            />
          </div>

          {error && (
            <div className="p-4 rounded-3xl bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-black uppercase text-center animate-in shake duration-500">
              {error}
            </div>
          )}

          <button
            disabled={loading || phone.length < 10 || password.length < 4}
            className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-xl hover:bg-indigo-700 hover:shadow-[0_25px_50px_-12px_rgba(79,70,229,0.3)] active:scale-[0.98] transition-all disabled:opacity-50 mt-6 shadow-xl shadow-indigo-100"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Entering...</span>
              </div>
            ) : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="mt-12 text-center">
          <button
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
            }}
            className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 transition-all uppercase tracking-widest py-4 px-8 bg-slate-50 rounded-2xl hover:bg-indigo-50"
          >
            {mode === 'login' ? "New student? Join now" : 'Already a student? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
