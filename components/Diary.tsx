
import React, { useState, useEffect } from 'react';
import { DiaryEntry } from '../types';
import { getDiarySupport } from '../services/gemini';

interface DiaryProps {
  entries: DiaryEntry[];
  setEntries: React.Dispatch<React.SetStateAction<DiaryEntry[]>>;
  userPhone: string;
}

const Diary: React.FC<DiaryProps> = ({ entries, setEntries, userPhone }) => {
  const [currentText, setCurrentText] = useState('');
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(true);
  const [password, setPassword] = useState('');
  const [storedPassword, setStoredPassword] = useState<string | null>(null);
  const [isSettingPassword, setIsSettingPassword] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  const passwordKey = `edu-diary-pass-${userPhone}`;

  useEffect(() => {
    const savedPass = localStorage.getItem(passwordKey);
    setStoredPassword(savedPass);
    if (!savedPass) {
      setIsSettingPassword(true);
      setIsLocked(true);
    } else {
      setIsSettingPassword(false);
      setIsLocked(true);
    }
    // Always reset state when switching user or opening diary
    setPassword('');
    setCurrentText('');
    setAiFeedback(null);
    setSelectedEntry(null);
  }, [userPhone, passwordKey]);

  const handleSetPassword = () => {
    if (password.length < 4) {
      alert("Password must be at least 4 characters.");
      return;
    }
    localStorage.setItem(passwordKey, password);
    setStoredPassword(password);
    setIsSettingPassword(false);
    setIsLocked(false);
    setPassword('');
  };

  const handleUnlock = () => {
    if (password === storedPassword) {
      setIsLocked(false);
      setPassword('');
    } else {
      alert("Incorrect password.");
    }
  };

  const handleSave = async () => {
    if (!currentText.trim()) return;
    setIsAnalyzing(true);
    
    try {
      const feedback = await getDiarySupport(currentText);
      setAiFeedback(feedback || null);
      
      const newEntry: DiaryEntry = {
        id: Date.now().toString(),
        content: currentText,
        date: Date.now()
      };
      setEntries([newEntry, ...entries]);
      setCurrentText('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLocked) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-120px)] bg-white rounded-3xl border border-slate-100 shadow-sm animate-in zoom-in duration-300">
        <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center text-3xl mb-4">🔐</div>
        <h3 className="text-2xl font-bold text-slate-800 mb-2">
          {isSettingPassword ? 'Set Secure Password' : 'Diary Locked'}
        </h3>
        <div className="bg-indigo-50 px-3 py-1 rounded-full mb-4">
          <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">User: {userPhone}</p>
        </div>
        <p className="text-slate-500 mb-8 max-w-sm text-center">
          {isSettingPassword 
            ? 'Since this is your first time on this account, please set a password to keep your thoughts private.' 
            : 'Enter your password to access your private diary for this account.'}
        </p>
        
        <div className="flex flex-col gap-4 w-64">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center text-lg tracking-widest"
            placeholder="••••"
            onKeyDown={(e) => e.key === 'Enter' && (isSettingPassword ? handleSetPassword() : handleUnlock())}
          />
          <button 
            onClick={isSettingPassword ? handleSetPassword : handleUnlock}
            className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
          >
            {isSettingPassword ? 'Set & Unlock' : 'Unlock Diary'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-120px)] gap-6 animate-in fade-in duration-500">
      <div className="flex-1 flex flex-col gap-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col h-2/3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800">
              {selectedEntry ? "Reviewing Memory" : "How are you feeling today?"}
            </h3>
            <span className="text-sm text-slate-400 font-medium">
              {selectedEntry ? new Date(selectedEntry.date).toLocaleDateString() : new Date().toLocaleDateString()}
            </span>
          </div>
          
          <textarea
            value={selectedEntry ? selectedEntry.content : currentText}
            onChange={(e) => !selectedEntry && setCurrentText(e.target.value)}
            readOnly={!!selectedEntry}
            className={`flex-1 rounded-2xl p-6 text-slate-700 resize-none focus:outline-none leading-relaxed border border-slate-100 ${
              selectedEntry ? 'bg-slate-50 italic' : 'bg-white'
            }`}
            placeholder="Write your thoughts, stress, or wins here..."
          />
          
          <div className="mt-4 flex justify-end gap-3">
             <button 
              onClick={() => setIsLocked(true)}
              className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
             >
              Lock Space
             </button>
             {selectedEntry ? (
               <button 
                onClick={() => setSelectedEntry(null)}
                className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
               >
                Write New Entry
               </button>
             ) : (
               <button 
                onClick={handleSave}
                disabled={!currentText.trim() || isAnalyzing}
                className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50"
               >
                {isAnalyzing ? 'Listening...' : 'Save & Share with AI'}
               </button>
             )}
          </div>
        </div>

        {!selectedEntry && aiFeedback && (
          <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-3xl animate-in slide-in-from-top-4">
            <h4 className="font-bold text-indigo-700 flex items-center gap-2 mb-2">
              <span>✨</span> AI Buddy Message
            </h4>
            <p className="text-indigo-600 text-sm italic">"{aiFeedback}"</p>
          </div>
        )}
      </div>

      <div className="w-80 bg-white border border-slate-100 rounded-3xl shadow-sm p-6 overflow-hidden flex flex-col">
        <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span>📜</span> Past Memories
        </h4>
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {entries.length === 0 ? (
            <div className="text-center py-12 px-4">
               <span className="text-3xl block mb-2 opacity-20">🍃</span>
               <p className="text-xs text-slate-400 italic">No memories yet. Your private notes will appear here.</p>
            </div>
          ) : (
            entries.map(entry => (
              <button
                key={entry.id}
                onClick={() => setSelectedEntry(entry)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  selectedEntry?.id === entry.id 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                    : 'bg-slate-50 border-slate-100 text-slate-600 hover:border-indigo-200'
                }`}
              >
                <span className={`text-[10px] font-bold block mb-2 uppercase ${selectedEntry?.id === entry.id ? 'text-indigo-100' : 'text-slate-400'}`}>
                  {new Date(entry.date).toLocaleDateString()}
                </span>
                <p className="text-sm line-clamp-2 leading-relaxed">{entry.content}</p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Diary;
