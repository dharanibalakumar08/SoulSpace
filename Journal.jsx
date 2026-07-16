import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiBookOpenLine, RiRobot2Line, RiSaveLine, RiDeleteBin6Line, RiSparklingLine } from 'react-icons/ri';
import { format } from 'date-fns';

const WRITING_PROMPTS = [
  "What's one thing that made you smile today, no matter how small?",
  "Describe a moment today where you felt most like yourself.",
  "What emotion is most present for you right now?",
  "If today had a color, what would it be and why?",
  "What's something you're grateful for that you haven't acknowledged lately?",
  "What would you tell your past self from a month ago?",
];

export default function Journal() {
  const [view, setView] = useState('write'); // write | history
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [prompt, setPrompt] = useState('');
  const [journals, setJournals] = useState([]);
  const [selectedJournal, setSelectedJournal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [promptLoading, setPromptLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [weeklySummary, setWeeklySummary] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => { loadJournals(); getRandomPrompt(); }, []);

  const loadJournals = async () => {
    try {
      const { data } = await api.get('/journal?limit=20');
      setJournals(data.journals);
    } catch {}
  };

  const getRandomPrompt = () => {
    setPrompt(WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)]);
  };

  const getAIPrompt = async () => {
    setPromptLoading(true);
    try {
      const { data } = await api.get('/journal/prompt');
      setPrompt(data.prompt);
    } catch { getRandomPrompt(); }
    setPromptLoading(false);
  };

  const usePrompt = () => {
    const newContent = content ? `${content}\n\n${prompt}\n` : `${prompt}\n`;
    setContent(newContent);
    textareaRef.current?.focus();
  };

  const saveJournal = async () => {
    if (!content.trim()) { toast.error('Write something first!'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/journal', { title: title || `Entry — ${format(new Date(), 'MMM d, yyyy')}`, content });
      toast.success('Journal saved! ✨');
      setAiAnalysis(data.journal);
      setTitle(''); setContent('');
      loadJournals();
    } catch (err) { toast.error(err.response?.data?.error || 'Save failed'); }
    setLoading(false);
  };

  const deleteJournal = async (id) => {
    try {
      await api.delete(`/journal/${id}`);
      toast.success('Entry deleted');
      setJournals(prev => prev.filter(j => j._id !== id));
      if (selectedJournal?._id === id) setSelectedJournal(null);
    } catch { toast.error('Delete failed'); }
  };

  const loadWeeklySummary = async () => {
    setShowSummary(true);
    if (weeklySummary) return;
    try {
      const { data } = await api.get('/journal/weekly-summary');
      setWeeklySummary(data.summary);
    } catch { setWeeklySummary('Could not generate summary. Keep journaling!'); }
  };

  const sentimentColors = { positive: '#4ade80', negative: '#f87171', neutral: '#fbbf24' };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Journal 📖</h1>
          <p className="text-slate-400 text-sm mt-1">Your private space for reflection and growth</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadWeeklySummary} className="btn-glass flex items-center gap-2 text-sm px-4 py-2">
            <RiSparklingLine size={16} /> AI Weekly Summary
          </button>
          <div className="flex glass-card p-1 rounded-xl">
            {['write', 'history'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${view === v ? 'bg-indigo-500/30 text-indigo-300' : 'text-slate-400 hover:text-white'}`}>
                {v === 'write' ? '✏️ Write' : '📚 History'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Summary Modal */}
      <AnimatePresence>
        {showSummary && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="glass-card p-6 border border-indigo-500/30" style={{ background: 'rgba(99,102,241,0.08)' }}>
            <div className="flex items-start justify-between mb-3">
              <h2 className="font-semibold text-indigo-300 flex items-center gap-2"><RiRobot2Line size={18} /> AI Weekly Summary</h2>
              <button onClick={() => setShowSummary(false)} className="text-slate-500 hover:text-white">✕</button>
            </div>
            {!weeklySummary ? (
              <div className="flex items-center gap-3 text-slate-400">
                <div className="w-5 h-5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                Generating your personalized summary...
              </div>
            ) : (
              <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{weeklySummary}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'write' ? (
          <motion.div key="write" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            {/* AI Prompt */}
            <div className="glass-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm text-slate-400 mb-1 flex items-center gap-1"><RiRobot2Line size={14} className="text-indigo-400" /> Today's prompt</p>
                  <p className="text-slate-200 italic leading-relaxed">"{prompt}"</p>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button onClick={getAIPrompt} disabled={promptLoading}
                    className="btn-glass text-xs px-3 py-1.5 flex items-center gap-1">
                    {promptLoading ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" /> : <RiSparklingLine size={12} />}
                    AI Prompt
                  </button>
                  <button onClick={usePrompt} className="btn-glass text-xs px-3 py-1.5">Use this</button>
                  <button onClick={getRandomPrompt} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">↺ New</button>
                </div>
              </div>
            </div>

            {/* Title */}
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder={`Entry — ${format(new Date(), 'MMMM d, yyyy')}`}
              className="input-glass text-lg font-semibold" id="journal-title" />

            {/* Content */}
            <div className="glass-card p-2">
              <textarea ref={textareaRef} value={content} onChange={e => setContent(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-slate-200 text-base leading-relaxed resize-none p-4 min-h-[300px]"
                placeholder="Start writing... let your thoughts flow freely 🌊" id="journal-content" />
              <div className="flex items-center justify-between px-4 pb-3 text-xs text-slate-500">
                <span>{content.split(/\s+/).filter(Boolean).length} words</span>
                <span>{content.length} characters</span>
              </div>
            </div>

            {/* Save button */}
            <div className="flex gap-3">
              <button onClick={saveJournal} disabled={loading || !content.trim()} className="btn-primary flex items-center gap-2 px-6 py-3">
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <RiSaveLine size={18} />}
                Save Entry
              </button>
            </div>

            {/* AI Analysis Result */}
            <AnimatePresence>
              {aiAnalysis?.reflectionQuestions?.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 border border-purple-500/20" style={{ background: 'rgba(167,139,250,0.05)' }}>
                  <h3 className="font-semibold text-purple-300 mb-3 flex items-center gap-2"><RiRobot2Line size={16} /> Reflection Questions for You</h3>
                  <div className="space-y-2">
                    {aiAnalysis.reflectionQuestions.map((q, i) => (
                      <div key={i} className="glass rounded-xl p-3 flex gap-3">
                        <span className="text-purple-400 font-bold flex-shrink-0">{i + 1}.</span>
                        <p className="text-slate-300 text-sm">{q}</p>
                      </div>
                    ))}
                  </div>
                  {aiAnalysis.sentiment?.label && (
                    <div className="mt-4 flex items-center gap-2 text-sm">
                      <span className="text-slate-400">Emotional tone:</span>
                      <span className="font-semibold capitalize px-2 py-0.5 rounded-full text-xs" style={{ color: sentimentColors[aiAnalysis.sentiment.label], background: `${sentimentColors[aiAnalysis.sentiment.label]}15` }}>
                        {aiAnalysis.sentiment.label}
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {journals.length === 0 ? (
                <div className="col-span-2 text-center py-16 text-slate-500">
                  <RiBookOpenLine size={48} className="mx-auto mb-4 opacity-30" />
                  <p>No journal entries yet. Start writing! ✨</p>
                </div>
              ) : journals.map((j, i) => (
                <motion.div key={j._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="glass-card p-5 cursor-pointer hover:border-indigo-500/30 transition-all"
                  onClick={() => setSelectedJournal(selectedJournal?._id === j._id ? null : j)}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">{j.title || 'Untitled Entry'}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{format(new Date(j.date), 'MMMM d, yyyy')}</p>
                    </div>
                    <button onClick={e => { e.stopPropagation(); deleteJournal(j._id); }} className="text-slate-600 hover:text-red-400 transition-colors p-1">
                      <RiDeleteBin6Line size={16} />
                    </button>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <span className="text-xs glass px-2 py-0.5 rounded-full text-slate-400">{j.wordCount || 0} words</span>
                    {j.sentiment?.label && (
                      <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: sentimentColors[j.sentiment.label], background: `${sentimentColors[j.sentiment.label]}15` }}>
                        {j.sentiment.label}
                      </span>
                    )}
                  </div>
                  <AnimatePresence>
                    {selectedJournal?._id === j._id && (
                      <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        className="text-sm text-slate-300 mt-3 leading-relaxed overflow-hidden">
                        {j.content?.slice(0, 300)}{j.content?.length > 300 ? '...' : ''}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
