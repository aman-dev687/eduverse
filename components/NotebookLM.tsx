
import React, { useState, useRef, useEffect } from 'react';
import { Note, Message } from '../types';
import { notebookGroundedChat, generateNotebookIntel, generatePodcastAudio, generateEdubook, cleanText } from '../services/gemini';

interface NotebookLMProps {
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

const NotebookLM: React.FC<NotebookLMProps> = ({ notes, setNotes }) => {
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [intelContent, setIntelContent] = useState<string | null>(null);
  const [intelType, setIntelType] = useState<'faq' | 'guide' | 'briefing' | 'edubook' | null>(null);
  const [isGeneratingPodcast, setIsGeneratingPodcast] = useState(false);

  const activeNote = notes.find(n => n.id === activeNoteId);
  const sources = notes.map(n => n.content).filter(c => c.trim().length > 0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleAddNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'New Source',
      content: '',
      updatedAt: Date.now(),
      isSource: true
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setIntelContent(null);
  };

  const handleUpdate = (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n));
  };

  const handleDelete = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (activeNoteId === id) setActiveNoteId(null);
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || isProcessing || sources.length === 0) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: chatInput, timestamp: Date.now() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsProcessing(true);

    const botMsgId = (Date.now() + 1).toString();
    setChatMessages(prev => [...prev, { id: botMsgId, role: 'model', content: '', timestamp: Date.now(), isLoading: true }]);

    try {
      const response = await notebookGroundedChat(userMsg.content, sources);
      setChatMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, content: response, isLoading: false } : m));
    } catch (e) {
      setChatMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, content: "Error communicating with notebook assistant.", isLoading: false } : m));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateIntel = async (type: 'faq' | 'guide' | 'briefing') => {
    if (sources.length === 0) return;
    setIsProcessing(true);
    setIntelType(type);
    setActiveNoteId(null);
    try {
      const response = await generateNotebookIntel(type, sources);
      setIntelContent(response);
    } catch (e) {
      setIntelContent("Failed to generate intelligence.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateEdubook = async () => {
    if (sources.length === 0) return;
    setIsProcessing(true);
    setIntelType('edubook');
    setActiveNoteId(null);
    try {
      const response = await generateEdubook(sources);
      setIntelContent(response);
    } catch (e) {
      setIntelContent("Failed to generate Edubook. Please ensure you have enough notes as sources.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)] gap-4 animate-in fade-in duration-500 overflow-hidden">
      {/* Sources Sidebar */}
      <div className="w-full lg:w-64 bg-white border border-slate-200 rounded-3xl flex flex-col p-4 shadow-sm overflow-hidden shrink-0">
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="font-bold text-slate-800 text-sm">Study Sources</h3>
          <button onClick={handleAddNote} className="text-indigo-600 hover:bg-indigo-50 p-1 rounded-lg transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 px-1">
          {notes.length === 0 ? (
            <p className="text-[10px] text-slate-400 text-center py-4">Add notes as sources to start.</p>
          ) : (
            notes.map(note => (
              <div key={note.id} className="relative group">
                <button
                  onClick={() => { setActiveNoteId(note.id); setIntelContent(null); }}
                  className={`w-full text-left p-3 rounded-xl transition-all border ${
                    activeNoteId === note.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-50 border-transparent hover:border-indigo-100 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs">📄</span>
                    <h4 className="font-bold truncate text-xs flex-1">{note.title || 'Untitled'}</h4>
                  </div>
                </button>
                <button 
                  onClick={() => handleDelete(note.id)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 text-rose-400 hover:text-rose-600 transition-opacity"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 gap-4 overflow-hidden">
        {/* Notebook Intelligence Actions */}
        <div className="bg-white p-3 border border-slate-200 rounded-[2rem] shadow-sm flex items-center justify-around shrink-0 overflow-x-auto gap-2 no-scrollbar">
          <button onClick={() => handleGenerateIntel('faq')} className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-600 transition-colors shrink-0">
            <span>❓</span> Generate FAQs
          </button>
          <button onClick={() => handleGenerateIntel('briefing')} className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-600 transition-colors shrink-0">
            <span>📝</span> Get Briefing
          </button>
          <button onClick={() => handleGenerateIntel('guide')} className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-600 transition-colors shrink-0">
            <span>🗺️</span> Study Guide
          </button>
          <div className="w-[1px] h-6 bg-slate-200"></div>
          <button 
            onClick={handleGenerateEdubook}
            className="flex items-center gap-3 px-8 py-3 bg-emerald-600 text-white hover:bg-emerald-700 rounded-2xl text-xs font-black transition-all shadow-lg shadow-emerald-100 shrink-0"
          >
            <span>📖</span> Write My Edubook
          </button>
        </div>

        {/* Workspace Container */}
        <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden">
          {/* Editor/Reader Area */}
          <div className="flex-1 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col p-6 overflow-hidden relative">
            {activeNote ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <input
                    value={activeNote.title}
                    onChange={(e) => handleUpdate(activeNote.id, { title: e.target.value })}
                    className="text-xl font-bold text-slate-800 bg-transparent focus:outline-none flex-1"
                    placeholder="Source Title"
                  />
                  <button onClick={() => setActiveNoteId(null)} className="text-slate-400 hover:text-rose-500">✕</button>
                </div>
                <textarea
                  value={activeNote.content}
                  onChange={(e) => handleUpdate(activeNote.id, { content: e.target.value })}
                  className="flex-1 bg-slate-50/30 rounded-2xl p-6 text-slate-700 resize-none focus:outline-none leading-relaxed text-sm border-none scrollbar-thin"
                  placeholder="Paste your study material here..."
                />
              </>
            ) : intelContent ? (
              <div className="h-full flex flex-col animate-in slide-in-from-bottom-4">
                <div className="flex items-center justify-between mb-4 border-b pb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{intelType === 'edubook' ? '📖' : '✨'}</span>
                    <div>
                      <h3 className="font-bold text-slate-800 capitalize">{intelType} Mode</h3>
                      <p className="text-[10px] text-indigo-600 font-black tracking-widest uppercase">Grounded in {sources.length} sources</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => window.print()} className="px-4 py-2 bg-slate-100 rounded-xl text-[10px] font-bold text-slate-600 hover:bg-slate-200">Print as PDF</button>
                    <button onClick={() => setIntelContent(null)} className="p-1.5 text-slate-400 hover:text-rose-500">✕</button>
                  </div>
                </div>
                <div className={`flex-1 overflow-y-auto p-10 rounded-2xl leading-relaxed text-slate-800 whitespace-pre-wrap ${intelType === 'edubook' ? 'bg-amber-50/20 font-serif border border-amber-100/30 shadow-inner text-lg' : 'bg-slate-50/50 text-sm'}`}>
                  {intelContent}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-10 animate-in fade-in duration-700">
                <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center text-5xl mb-6 shadow-inner">📓</div>
                <h3 className="text-2xl font-black text-slate-800 mb-2">Notebook Intelligence</h3>
                <p className="text-slate-500 text-sm max-w-sm leading-relaxed">
                  Upload your study notes as "Sources" on the left, then use AI to transform them into structured books or get instant answers.
                </p>
              </div>
            )}
            
            {isProcessing && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center z-50">
                 <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                 <p className="text-indigo-600 font-bold animate-pulse uppercase tracking-widest text-xs">AI is synthesizing your knowledge...</p>
              </div>
            )}
          </div>

          {/* AI Notebook Assistant (Grounded Chat) */}
          <div className="w-full md:w-80 bg-slate-50 border border-slate-200 rounded-3xl shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <span className="text-indigo-600 text-sm">✨</span>
                 <h4 className="font-bold text-xs text-slate-800 uppercase tracking-tight">Source Assistant</h4>
               </div>
               <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded uppercase">Context Active</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.length === 0 && (
                <div className="text-center py-8 opacity-40 px-4">
                  <div className="w-10 h-10 bg-slate-200 rounded-full mx-auto mb-3 flex items-center justify-center text-xs">💬</div>
                  <p className="text-[10px] text-slate-500 italic">I only answer using your uploaded sources. Ask me to find facts or explain concepts from your notes.</p>
                </div>
              )}
              {chatMessages.map(m => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[90%] text-xs shadow-sm ${m.role === 'user' ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-white text-slate-700 border border-slate-100'}`}>
                    {m.isLoading ? (
                      <div className="flex gap-1 py-1">
                        <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce"></div>
                        <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 bg-white border-t border-slate-200">
              <div className="flex gap-2">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="Query sources..."
                  className="flex-1 bg-slate-100 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button 
                  onClick={handleSendChat}
                  disabled={!chatInput.trim() || isProcessing || sources.length === 0}
                  className="bg-indigo-600 text-white w-10 h-10 rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotebookLM;
