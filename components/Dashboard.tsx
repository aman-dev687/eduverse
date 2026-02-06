
import React, { useState, useEffect } from 'react';
import { AppSection, User } from '../types';
import { OWNER_PHONE, APP_VERSION } from '../constants';

interface DashboardProps {
  user: User;
  onNavigate: (section: AppSection) => void;
  streak: number;
  points: number;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, streak, points }) => {
  const isOwner = user.phone === OWNER_PHONE;
  const [latency, setLatency] = useState<number>(0);

  useEffect(() => {
    if (isOwner) {
      const start = performance.now();
      // Use a background fetch for latency; handle failures silently
      fetch(window.location.href, { method: 'HEAD', cache: 'no-cache' })
        .then(() => {
          setLatency(Math.round(performance.now() - start));
        })
        .catch(() => {
          // If self-fetch is blocked by CORS/Preview environment, set a default
          setLatency(0);
        });
    }
  }, [isOwner]);
  
  const cards: { id: AppSection; title: string; desc: string; icon: string; color: string }[] = [
    { id: 'assistant', title: 'AI Assistant', desc: 'Ask questions, get summaries, and generate ideas.', icon: '🤖', color: 'bg-indigo-50 text-indigo-600' },
    { id: 'subjects', title: 'Subject Dashboard', desc: 'Focused study with subject-specific AI experts.', icon: '📚', color: 'bg-emerald-50 text-emerald-600' },
    { id: 'homework', title: 'Homework Solver', desc: 'Upload images and get step-by-step help.', icon: '✏️', color: 'bg-rose-50 text-rose-600' },
    { id: 'chat', title: 'Community Chat', desc: 'Connect with other students around the globe.', icon: '💬', color: 'bg-teal-50 text-teal-600' },
    { id: 'notes', title: 'Smart Notes', desc: 'Organize notes and let AI summarize them for you.', icon: '📝', color: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome, {user.name}! 👋</h2>
            {isOwner && (
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-indigo-100 text-indigo-600 text-[9px] font-black uppercase rounded-full border border-indigo-200">
                  Core Sync: Active
                </span>
                <span className="px-2 py-1 bg-slate-100 text-slate-500 text-[9px] font-black uppercase rounded-md border border-slate-200">
                  {latency > 0 ? `${latency}ms Ping` : 'Local Dev'}
                </span>
              </div>
            )}
          </div>
          <p className="text-[10px] text-indigo-600 font-black uppercase tracking-[0.4em] mt-2">The future belongs to the curious</p>
        </div>
        
        <div className="bg-white border border-slate-100 rounded-2xl px-5 py-3 shadow-sm flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Study Streak</span>
            <span className="text-sm font-black text-orange-500 flex items-center gap-1.5">🔥 {streak} Days</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-100"></div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Focus Points</span>
            <span className="text-sm font-black text-indigo-600">✨ {points}</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => onNavigate(card.id)}
            className="group text-left p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden"
          >
            <div className={`w-16 h-16 rounded-2xl ${card.color} flex items-center justify-center text-4xl mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}>
              {card.icon}
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{card.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{card.desc}</p>
            
            <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-500">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-12 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-10 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h4 className="text-3xl font-black tracking-tighter mb-4">Eduverse Core v{APP_VERSION}</h4>
            <p className="text-indigo-100/80 text-lg max-w-xl leading-relaxed">
              Experience zero-latency intelligence. Your notes are grounded in private AI, ensuring your study context is never lost.
            </p>
          </div>
          <button 
            onClick={() => onNavigate('notes')}
            className="px-10 py-5 bg-white text-indigo-600 rounded-3xl font-black text-lg shadow-2xl shadow-black/20 hover:scale-105 active:scale-95 transition-all shrink-0"
          >
            Go to Workspace
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
