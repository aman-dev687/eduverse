
import React, { useState, useEffect } from 'react';
import { AppSection, Note, DiaryEntry, User } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Assistant from './components/Assistant';
import SubjectsList from './components/SubjectsList';
import HomeworkSolver from './components/HomeworkSolver';
import NotesManager from './components/NotesManager';
import Diary from './components/Diary';
import ChatCommunity from './components/ChatCommunity';
import DoubtBox from './components/DoubtBox';
import Auth from './components/Auth';
import { OWNER_PHONE } from './constants';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [notes, setNotes] = useState<Note[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const savedUser = localStorage.getItem('edu-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      const userNotesKey = `edu-notes-${user.phone}`;
      const userDiaryKey = `edu-diary-${user.phone}`;
      const savedNotes = localStorage.getItem(userNotesKey);
      const savedDiary = localStorage.getItem(userDiaryKey);
      setNotes(savedNotes ? JSON.parse(savedNotes) : []);
      setDiaryEntries(savedDiary ? JSON.parse(savedDiary) : []);
      localStorage.setItem('edu-user', JSON.stringify(user));
    }
  }, [user]);

  useEffect(() => {
    if (user) localStorage.setItem(`edu-notes-${user.phone}`, JSON.stringify(notes));
  }, [notes, user]);

  useEffect(() => {
    if (user) localStorage.setItem(`edu-diary-${user.phone}`, JSON.stringify(diaryEntries));
  }, [diaryEntries, user]);

  const handleLogin = (userData: User) => setUser(userData);
  const handleLogout = () => { setUser(null); setActiveSection('dashboard'); };

  const stats = (() => {
    const allActivityTimestamps = [...notes.map(n => n.updatedAt), ...diaryEntries.map(d => d.date)];
    const uniqueDays = new Set(allActivityTimestamps.map(ts => new Date(ts).toDateString()));
    return { streak: uniqueDays.size, focusPoints: (notes.length * 100) + (diaryEntries.length * 50) };
  })();

  if (loading) return null;
  if (!user) return <Auth onLogin={handleLogin} />;

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard': return <Dashboard user={user} onNavigate={setActiveSection} streak={stats.streak} points={stats.focusPoints} />;
      case 'assistant': return <Assistant />;
      case 'subjects': return <SubjectsList />;
      case 'homework': return <HomeworkSolver />;
      case 'doubtbox': return <DoubtBox />;
      case 'chat': return <ChatCommunity user={user} onUpdateUser={setUser} />;
      case 'notes': return <NotesManager notes={notes} setNotes={setNotes} />;
      case 'diary': return <Diary entries={diaryEntries} setEntries={setDiaryEntries} userPhone={user.phone} />;
      default: return <Dashboard user={user} onNavigate={setActiveSection} streak={stats.streak} points={stats.focusPoints} />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#f1f5f9] overflow-hidden text-slate-900">
      <Sidebar 
        activeSection={activeSection} 
        onNavigate={setActiveSection} 
        taskCount={notes.length + diaryEntries.length}
        onLogout={handleLogout}
        user={user}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto h-full">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
