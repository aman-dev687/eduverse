
import React, { useState } from 'react';
import { solveHomework, cleanText } from '../services/gemini';
import { SUBJECTS } from '../constants';

const HomeworkSolver: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [subject, setSubject] = useState(SUBJECTS[0].name);
  const [extraPrompt, setExtraPrompt] = useState('');
  const [solution, setSolution] = useState('');
  const [isSolving, setIsSolving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setSelectedImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSolve = async () => {
    if (!selectedImage && !extraPrompt.trim()) {
      alert("Please upload a photo OR type your question in the box below.");
      return;
    }
    
    setIsSolving(true);
    setSolution('');
    try {
      const result = await solveHomework(subject, extraPrompt, selectedImage, mimeType);
      setSolution(cleanText(result || "EduVerse AI was unable to generate a solution."));
    } catch (error: any) {
      setSolution(`Analysis Error: ${error?.message || 'Failed to analyze the question.'}`);
    } finally {
      setIsSolving(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Homework Solver ✏️</h2>
        <p className="text-slate-500">Solve doubts instantly by typing them or uploading a photo.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <label className="block text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Step 1: Select Subject</label>
            <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto p-1">
              {SUBJECTS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSubject(s.name)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                    subject === s.name ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <label className="block text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Step 2: Upload Photo (Optional)</label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-slate-200 border-dashed rounded-3xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors relative overflow-hidden">
                {selectedImage ? (
                  <img src={`data:${mimeType};base64,${selectedImage}`} className="w-full h-full object-contain p-2" alt="Homework preview" />
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <span className="text-4xl mb-2">📸</span>
                    <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-slate-400">PNG, JPG or PDF</p>
                  </div>
                )}
                <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleFileChange} />
              </label>
            </div>
            {selectedImage && (
              <button 
                onClick={() => { setSelectedImage(null); setMimeType(null); }}
                className="mt-2 text-xs text-rose-500 font-bold hover:underline"
              >
                Remove Image
              </button>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <label className="block text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Step 3: Type Your Question</label>
            <textarea
              value={extraPrompt}
              onChange={(e) => setExtraPrompt(e.target.value)}
              placeholder="Type your question here..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm h-32 resize-none"
            />
          </div>

          <button
            onClick={handleSolve}
            disabled={(!selectedImage && !extraPrompt.trim()) || isSolving}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100"
          >
            {isSolving ? 'EduVerse is Thinking...' : 'Solve Now'}
          </button>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm min-h-[500px] flex flex-col">
          <h3 className="font-bold text-slate-800 mb-4 border-b pb-4">EduVerse AI Solution</h3>
          <div className="flex-1 overflow-y-auto">
            {isSolving ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="animate-pulse tracking-wide">Crunching the data for you...</p>
              </div>
            ) : solution ? (
              <div className={`prose prose-slate max-w-none whitespace-pre-wrap text-sm leading-relaxed ${solution.startsWith('Analysis Error:') ? 'text-rose-600 font-bold bg-rose-50 p-4 rounded-xl border border-rose-100' : 'text-slate-600'}`}>
                {solution}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center px-6">
                <span className="text-5xl mb-4">💡</span>
                <p className="font-medium text-slate-500">Type a question or upload a photo to get a step-by-step solution immediately.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeworkSolver;
