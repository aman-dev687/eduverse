
import React, { useState, useRef, useEffect } from 'react';
import { SUBJECTS } from '../constants';
import { Subject, Message } from '../types';
import { chatWithAI, cleanText } from '../services/gemini';

const SubjectsList: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedMimeType, setAttachedMimeType] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    setMessages([
      { id: '1', role: 'model', content: `Hello! I'm your specialized ${subject.name} AI tutor. Ask me anything related to this subject! You can also attach photos of your problems.`, timestamp: Date.now() }
    ]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedMimeType(file.type);
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setAttachedImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachedImage) || !selectedSubject) return;

    const userMsg: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      content: input || (attachedImage ? "Please look at this attachment." : ""), 
      timestamp: Date.now(),
      imageUrl: attachedImage ? `data:${attachedMimeType};base64,${attachedImage}` : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    const currentImage = attachedImage;
    const currentMime = attachedMimeType;
    
    setInput('');
    setAttachedImage(null);
    setAttachedMimeType(null);
    setIsLoading(true);

    const botMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: botMsgId, role: 'model', content: '', timestamp: Date.now(), isLoading: true }]);

    try {
      const history = messages.map(m => ({ role: m.role, parts: [{ text: m.content }] }));
      const response = await chatWithAI(
        currentInput || "Analyze the attached file.", 
        selectedSubject.systemPrompt, 
        history, 
        currentImage, 
        currentMime
      );
      setMessages(prev => prev.map(m => 
        m.id === botMsgId ? { ...m, content: cleanText(response || "I am here to help you."), isLoading: false } : m
      ));
    } catch (error: any) {
      const errorMsg = error?.message || "Subject AI had an error.";
       setMessages(prev => prev.map(m => 
        m.id === botMsgId ? { ...m, content: `Error: ${errorMsg}`, isLoading: false } : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  if (selectedSubject) {
    return (
      <div className="flex flex-col h-[calc(100vh-120px)] animate-in slide-in-from-right duration-300">
        <div className="mb-4 flex items-center justify-between">
          <button 
            onClick={() => setSelectedSubject(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium"
          >
            <span>←</span> Back to Subjects
          </button>
          <div className="flex items-center gap-2">
             <span className="text-2xl">{selectedSubject.icon}</span>
             <h3 className="text-xl font-bold text-slate-800">{selectedSubject.name} Specialist</h3>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-4 rounded-2xl max-w-[85%] ${m.role === 'user' ? 'bg-indigo-600 text-white' : m.content.startsWith('Error:') ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                   {m.isLoading ? (
                     <div className="flex gap-1 py-1">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                     </div>
                   ) : (
                     <>
                        {m.imageUrl && <img src={m.imageUrl} alt="User attachment" className="mb-3 rounded-lg max-h-48 object-cover w-full border border-black/10" />}
                        <p className="whitespace-pre-wrap">{m.content}</p>
                     </>
                   )}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          
          <div className="p-4 bg-slate-50/50 border-t border-slate-100">
            {attachedImage && (
              <div className="mb-3 relative inline-block">
                <img src={`data:${attachedMimeType};base64,${attachedImage}`} className="h-16 w-16 object-cover rounded-xl border-2 border-indigo-200" alt="Selected" />
                <button 
                  onClick={() => setAttachedImage(null)}
                  className="absolute -top-2 -right-2 bg-rose-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm"
                >
                  ✕
                </button>
              </div>
            )}
            <div className="flex gap-2">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-12 h-12 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-xl hover:bg-slate-50 transition-colors shrink-0"
              >
                📎
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder={`Ask a ${selectedSubject.name} question...`}
              />
              <button 
                onClick={handleSend}
                disabled={(!input.trim() && !attachedImage) || isLoading}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50"
              >
                {isLoading ? '...' : 'Ask'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Choose a Subject</h2>
        <p className="text-slate-500">Pick a specialized AI tutor to help you dive deeper.</p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            onClick={() => handleSelect(s)}
            className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all group text-left"
          >
            <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>
              {s.icon}
            </div>
            <h3 className="font-bold text-lg text-slate-800">{s.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{s.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SubjectsList;
