
import React, { useState, useEffect } from 'react';
import { AppSection, User } from '../types';
import { OWNER_PHONE, APP_LOGO_PATH, APP_VERSION } from '../constants';

interface SidebarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  taskCount: number;
  onLogout: () => void;
  user?: User | null;
}

export const AppLogo = ({ className = "w-32 h-32" }: { className?: string }) => {
  return (
    <div className={`flex items-center justify-center overflow-hidden rounded-3xl bg-white shadow-inner ${className}`}>
      <img src={APP_LOGO_PATH} alt="Eduverse Logo" className="w-full h-full object-contain p-2" referrerPolicy="no-referrer" loading="eager" />
    </div>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activeSection, onNavigate, taskCount, onLogout, user }) => {
  const isOwner = user?.phone === OWNER_PHONE;
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      const checkUpdate = () => {
        try {
          navigator.serviceWorker.getRegistration()
            .then(reg => {
              if (reg) {
                reg.update().catch(() => {}); // Silence update errors
              }
            })
            .catch(err => {
              console.debug('ServiceWorker check suppressed:', err.message);
            });
        } catch (e) {
          // Fallback for environments that throw on access
        }
      };
      
      const interval = setInterval(checkUpdate, 1000 * 60 * 15);

      try {
        navigator.serviceWorker.getRegistration().then(reg => {
          if (reg) {
            reg.onupdatefound = () => {
              const installingWorker = reg.installing;
              if (installingWorker) {
                installingWorker.onstatechange = () => {
                  if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    setUpdateAvailable(true);
                  }
                };
              }
            };
          }
        }).catch(() => {});
      } catch (e) {}

      return () => clearInterval(interval);
    }
  }, []);

  const handleUpdate = () => {
    window.location.reload();
  };

  const menuItems: { id: AppSection; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Overview', icon: '🏠' },
    { id: 'assistant', label: 'AI Tutor', icon: '🤖' },
    { id: 'doubtbox', label: 'Doubt Box', icon: '❓' },
    { id: 'subjects', label: 'Learn', icon: '📚' },
    { id: 'homework', label: 'Solve', icon: '✏️' },
    { id: 'notes', label: 'My Notes', icon: '📝' },
    { id: 'chat', label: 'Community', icon: '💬' },
    { id: 'diary', label: 'Diary', icon: '📔' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-100 h-full overflow-y-auto sidebar-scroll">
      <div className="p-10 pb-6 flex-shrink-0">
        <div className="flex flex-col items-center mb-4">
          <AppLogo className="w-40 h-40" />
          <h1 className="text-4xl mt-3 font-black tracking-tighter text-indigo-600 drop-shadow-sm">Eduverse</h1>
          <p className="text-[9px] text-center text-slate-300 font-bold tracking-[0.4em] uppercase mt-2">Study Ecosystem</p>
        </div>
      </div>

      <nav className="flex-1 px-6 space-y-1.5 mt-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${
              activeSection === item.id
                ? 'bg-indigo-600 text-white font-bold shadow-2xl shadow-indigo-200'
                : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
            }`}
          >
            <span className={`text-xl transition-transform group-hover:scale-110 ${activeSection === item.id ? 'scale-110' : ''}`}>{item.icon}</span>
            <span className="text-sm font-semibold tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-8 mt-auto flex-shrink-0 border-t border-slate-50">
        <div className="flex flex-col gap-4">
          {updateAvailable && (
            <button 
              onClick={handleUpdate}
              className="w-full relative group/update overflow-hidden rounded-[1.5rem] p-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500 animate-gradient-x shadow-2xl shadow-indigo-200"
            >
              <div className="bg-white rounded-[1.4rem] px-4 py-4 flex items-center justify-center gap-3 transition-colors group-hover/update:bg-transparent group-hover/update:text-white">
                <span className="animate-bounce">✨</span> 
                <span className="font-black text-[10px] uppercase tracking-widest">Update Version v{APP_VERSION}</span>
              </div>
            </button>
          )}

          <div className="px-4 py-3 flex items-center gap-4 bg-slate-50 rounded-3xl border border-slate-100 transition-all hover:border-indigo-100">
             <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-sm font-bold overflow-hidden shadow-lg border-2 border-white relative">
               {user?.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover" alt="Profile" /> : user?.name?.charAt(0) || 'U'}
               {isOwner && <div className="absolute -top-1 -right-1 bg-amber-400 text-[8px] w-4 h-4 rounded-full flex items-center justify-center border border-white shadow-sm">👑</div>}
             </div>
             <div className="flex-1 min-w-0">
               <div className="flex items-center gap-1">
                 <p className="text-xs font-black text-slate-800 truncate">{user?.name}</p>
                 {isOwner && <span className="text-indigo-600 text-[10px]" title="Verified Owner">✔️</span>}
               </div>
               <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{isOwner ? 'Administrator' : 'Student Pro'}</p>
             </div>
          </div>
          
          <div className="flex items-center justify-between px-2">
            <button onClick={onLogout} className="text-slate-400 hover:text-rose-600 transition-all font-bold text-[10px] uppercase tracking-widest">
              Log Out
            </button>
            <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 shadow-sm">
               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
               <span className="text-[9px] font-black text-slate-500">v{APP_VERSION}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
