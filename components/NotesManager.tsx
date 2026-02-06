
import React, { useState } from 'react';
import { Note } from '../types';
import { summarizeNotes } from '../services/gemini';

interface NotesManagerProps {
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

const NotesManager: React.FC<NotesManagerProps> = ({ notes, setNotes }) => {
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const activeNote = notes.find(n => n.id === activeNoteId);

  const handleAddNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Untitled Note',
      content: '',
      updatedAt: Date.now()
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const handleUpdate = (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n));
  };

  const handleSummarize = async () => {
    if (!activeNote?.content) return;
    setIsSummarizing(true);
    try {
      const summary = await summarizeNotes(activeNote.content);
      if (summary) {
        handleUpdate(activeNote.id, { content: activeNote.content + "\n\n--- AI SUMMARY ---\n" + summary });
      }
    } catch (error) {
      alert("AI was unable to summarize at this time.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleDelete = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (activeNoteId === id) setActiveNoteId(null);
  };

  return (
    <div className="flex h-[calc(100vh-120px)] gap-6 animate-in fade-in duration-500">
      <div className="w-64 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col p-4">
        <button 
          onClick={handleAddNote}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold mb-6 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
        >
          <span>➕</span> New Note
        </button>
        <div className="flex-1 overflow-y-auto space-y-2">
          {notes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">No Notes Yet</p>
            </div>
          ) : (
            notes.map(note => (
              <button
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className={`w-full text-left p-4 rounded-2xl transition-all border ${
                  activeNoteId === note.id 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold' 
                    : 'bg-white border-transparent hover:bg-slate-50 text-slate-600'
                }`}
              >
                <h4 className="truncate text-sm">{note.title || 'Untitled'}</h4>
                <p className="text-[9px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex-1 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col p-8 overflow-hidden">
        {activeNote ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <input
                value={activeNote.title}
                onChange={(e) => handleUpdate(activeNote.id, { title: e.target.value })}
                className="text-2xl font-bold text-slate-800 bg-transparent focus:outline-none w-full"
                placeholder="Note Title"
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleSummarize}
                  disabled={isSummarizing || !activeNote.content}
                  className="px-5 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-100 disabled:opacity-50 whitespace-nowrap transition-colors"
                >
                  {isSummarizing ? 'Summarizing...' : '✨ AI Summarize'}
                </button>
                <button 
                  onClick={() => handleDelete(activeNote.id)}
                  className="px-5 py-2.5 bg-rose-50 text-rose-600 rounded-xl text-sm font-bold hover:bg-rose-100 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
            <textarea
              value={activeNote.content}
              onChange={(e) => handleUpdate(activeNote.id, { content: e.target.value })}
              className="flex-1 bg-slate-50/50 rounded-2xl p-6 text-slate-700 resize-none focus:outline-none focus:ring-1 focus:ring-indigo-100 leading-relaxed scrollbar-thin text-base border border-slate-100"
              placeholder="Start typing your notes here..."
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center">
             <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-4xl mb-6 shadow-inner">📝</div>
             <h3 className="text-2xl font-black text-slate-800 mb-2">My Smart Notes</h3>
             <p className="max-w-xs text-sm text-slate-500 leading-relaxed">
               Create a new note to start organizing your studies and get instant AI summaries of your material.
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesManager;
