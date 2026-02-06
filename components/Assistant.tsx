
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { chatWithAI, generateEducationalImage, cleanText } from '../services/gemini';

const Assistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', content: "Hello! I'm your EduVerse AI Assistant. How can I help you with your studies today?", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedMimeType, setAttachedMimeType] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if ((!input.trim() && !attachedImage) || isProcessing) return;
    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input || "Analyze attachment", timestamp: Date.now(), imageUrl: attachedImage ? `data:${attachedMimeType};base64,${attachedImage}` : undefined };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    const currentImage = attachedImage;
    const currentMime = attachedMimeType;
    setInput(''); setAttachedImage(null); setAttachedMimeType(null);
    setIsProcessing(true);
    const botMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: botMsgId, role: 'model', content: '', timestamp: Date.now(), isLoading: true }]);

    try {
      const history = messages.map(m => ({ role: m.role, parts: [{ text: m.content }] }));
      const response = await chatWithAI(currentInput || "Analyze file.", "General AI Assistant", history, currentImage, currentMime);
      setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, content: cleanText(response), isLoading: false } : m));
    } catch (error: any) {
      setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, content: `CRITICAL ERROR: ${error.message}`, isLoading: false } : m));
    } finally { setIsProcessing(false); }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-50 flex items-center gap-3 bg-slate-50/50">
        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-xl">🤖</div>
        <h3 className="font-bold text-slate-800">EduVerse AI Tutor</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : msg.content.includes('CRITICAL ERROR') ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-slate-100 text-slate-700'}`}>
              {msg.isLoading ? <div className="flex gap-1 py-1"><div className="w-2 h-2 bg-current rounded-full animate-bounce"></div><div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.2s]"></div><div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.4s]"></div></div> : <><p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p></>}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>
      <div className="p-4 bg-white border-t border-slate-100 flex items-center gap-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())} placeholder="Ask me anything..." className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-16" />
        <button onClick={handleSend} disabled={!input.trim() || isProcessing} className="h-14 w-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all disabled:opacity-50"> {isProcessing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : '▶'} </button>
      </div>
    </div>
  );
};

export default Assistant;
