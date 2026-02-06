
import React, { useState, useEffect } from 'react';
import { clearDoubt } from '../services/gemini';

interface ResolvedDoubt {
  id: string;
  concept: string;
  explanation: string;
  mode: string;
  timestamp: number;
}

const DoubtBox: React.FC = () => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'simple' | 'analogy' | 'deep'>('simple');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<ResolvedDoubt[]>([]);
  const [activeExplanation, setActiveExplanation] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('eduverse-resolved-doubts');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleClearDoubt = async () => {
    if (!input.trim() || isLoading) return;
    setIsLoading(true);
    setActiveExplanation(null);
    setErrorText(null);
    try {
      const explanation = await clearDoubt(input, mode);
      const newDoubt: ResolvedDoubt = { id: Date.now().toString(), concept: input, explanation, mode, timestamp: Date.now() };
      const updatedHistory = [newDoubt, ...history];
      setHistory(updatedHistory);
      localStorage.setItem('eduverse-resolved-doubts', JSON.stringify(updatedHistory));
      setActiveExplanation(explanation);
      setInput('');
    } catch (error: any) {
      setErrorText(`ERROR: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 pb-10">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Doubt Box ❓</h2>
        <p className="text-slate-500">Understand the concept forever.</p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="What's confusing you?" className="w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 h-40 resize-none transition-all" />
            <div className="mt-8 flex gap-4">
              {['simple', 'analogy', 'deep'].map((m: any) => (
                <button key={m} onClick={() => setMode(m)} className={`flex-1 p-4 rounded-2xl border transition-all ${mode === m ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-500'}`}> {m.toUpperCase()} </button>
              ))}
            </div>
            <button onClick={handleClearDoubt} disabled={!input.trim() || isLoading} className="w-full mt-8 py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xl hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-xl shadow-indigo-100"> {isLoading ? 'Synthesizing...' : 'Clear My Doubt'} </button>
          </div>
          {errorText && <div className="bg-rose-50 border border-rose-100 p-8 rounded-[2.5rem] text-rose-700 font-bold">{errorText}</div>}
          {activeExplanation && <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-[2.5rem] prose prose-emerald text-emerald-900 leading-relaxed whitespace-pre-wrap">{activeExplanation}</div>}
        </div>
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm h-fit">
            <h3 className="font-bold text-slate-800 mb-4">Resolved Concepts</h3>
            <div className="space-y-3">{history.map((item) => (<button key={item.id} onClick={() => { setActiveExplanation(item.explanation); setMode(item.mode as any); }} className="w-full text-left p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all"><p className="text-sm font-bold text-slate-700 truncate">{item.concept}</p></button>))}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoubtBox;
