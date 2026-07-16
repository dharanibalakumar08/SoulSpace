import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const AFFIRMATIONS = [
  "You are safe. You are here. You are enough.",
  "This feeling is temporary. You have survived difficult moments before.",
  "Take it one breath at a time. That's all you need to do right now.",
  "You are not alone in this. Many others understand exactly how you feel.",
  "Your feelings are valid. It's okay to feel this way.",
  "This too shall pass. You are stronger than you know.",
  "Be gentle with yourself. You're doing the best you can.",
];

const GROUNDING = [
  { sense: '👀 SEE', instruction: 'Name 5 things you can see around you', items: 5 },
  { sense: '✋ TOUCH', instruction: 'Name 4 things you can physically feel', items: 4 },
  { sense: '👂 HEAR', instruction: 'Name 3 things you can hear right now', items: 3 },
  { sense: '👃 SMELL', instruction: 'Name 2 things you can smell', items: 2 },
  { sense: '👅 TASTE', instruction: 'Name 1 thing you can taste', items: 1 },
];

export default function EmergencyCalm() {
  const [phase, setPhase] = useState('breathe'); // breathe | grounding | affirmations
  const [breathePhase, setBreathePhase] = useState('inhale');
  const [breatheCount, setBreatheCount] = useState(0);
  const [affIndex, setAffIndex] = useState(0);
  const [groundingStep, setGroundingStep] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (phase !== 'breathe') return;
    const sequence = [
      { label: 'inhale', duration: 4000 },
      { label: 'hold', duration: 2000 },
      { label: 'exhale', duration: 6000 },
      { label: 'rest', duration: 2000 },
    ];
    let i = 0;
    const tick = () => {
      setBreathePhase(sequence[i].label);
      if (sequence[i].label === 'inhale') setBreatheCount(c => c + 1);
      i = (i + 1) % sequence.length;
    };
    tick();
    let timeout;
    const run = () => {
      tick();
      timeout = setTimeout(run, sequence[i === 0 ? sequence.length - 1 : i - 1].duration);
    };
    timeout = setTimeout(run, sequence[0].duration);
    return () => clearTimeout(timeout);
  }, [phase]);

  useEffect(() => {
    const t = setInterval(() => setAffIndex(i => (i + 1) % AFFIRMATIONS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const phaseColors = { inhale: ['#38bdf8', '#818cf8'], hold: ['#fbbf24', '#fb923c'], exhale: ['#4ade80', '#34d399'], rest: ['#a78bfa', '#818cf8'] };
  const phaseLabels = { inhale: 'Breathe In...', hold: 'Hold...', exhale: 'Breathe Out...', rest: 'Rest...' };
  const colors = phaseColors[breathePhase] || phaseColors.inhale;

  return (
    <div className="min-h-screen emergency-overlay flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none animate-pulse"
        style={{ background: `radial-gradient(circle, ${colors[0]}, transparent)` }} />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none animate-pulse"
        style={{ background: `radial-gradient(circle, ${colors[1]}, transparent)`, animationDelay: '1s' }} />

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <h1 className="font-display text-4xl font-bold text-white mb-2">You're Safe 💙</h1>
        <p className="text-slate-400">Take a moment. We're here with you.</p>
      </motion.div>

      {/* Phase tabs */}
      <div className="flex gap-2 glass-dark rounded-2xl p-1 mb-8">
        {[{ id: 'breathe', label: '🌬️ Breathe' }, { id: 'grounding', label: '🌍 Ground' }, { id: 'affirmations', label: '💫 Affirm' }].map(t => (
          <button key={t.id} onClick={() => setPhase(t.id)}
            className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${phase === t.id ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {phase === 'breathe' && (
          <motion.div key="breathe" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.h2 key={breathePhase} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="font-display text-3xl font-bold mb-10 text-white">
                {phaseLabels[breathePhase]}
              </motion.h2>
            </AnimatePresence>

            <motion.div
              animate={{ scale: breathePhase === 'inhale' ? 1.4 : breathePhase === 'exhale' ? 0.7 : 1 }}
              transition={{ duration: breathePhase === 'inhale' ? 4 : breathePhase === 'exhale' ? 6 : 0.5, ease: 'easeInOut' }}
              className="w-52 h-52 rounded-full flex items-center justify-center mb-10"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${colors[0]}cc, ${colors[1]}80)`,
                boxShadow: `0 0 80px ${colors[0]}40, 0 0 40px ${colors[0]}20`,
              }}
            >
              <div className="text-center">
                <div className="font-display text-6xl font-bold text-white">{breatheCount}</div>
                <div className="text-white/60 text-sm">breaths</div>
              </div>
            </motion.div>

            <p className="text-slate-400 text-center max-w-xs">
              Follow the circle. Breathe in as it expands, out as it contracts.
            </p>
          </motion.div>
        )}

        {phase === 'grounding' && (
          <motion.div key="grounding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="w-full max-w-lg">
            <h2 className="font-display text-2xl font-bold text-white text-center mb-6">5-4-3-2-1 Grounding</h2>
            <div className="space-y-3">
              {GROUNDING.map((g, i) => (
                <motion.div key={g.sense} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                  onClick={() => setGroundingStep(Math.max(groundingStep, i + 1))}
                  className={`glass-card p-4 cursor-pointer transition-all ${groundingStep > i ? 'border-indigo-500/40 bg-indigo-500/05' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center glass flex-shrink-0">
                      <span className="font-bold text-white">{g.items}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{g.sense}</p>
                      <p className="text-slate-400 text-sm">{g.instruction}</p>
                    </div>
                    {groundingStep > i && <span className="ml-auto text-green-400">✓</span>}
                  </div>
                </motion.div>
              ))}
            </div>
            {groundingStep >= 5 && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-green-400 mt-6 text-lg font-semibold">
                ✨ You're fully grounded. You're here. You're okay.
              </motion.p>
            )}
          </motion.div>
        )}

        {phase === 'affirmations' && (
          <motion.div key="affirmations" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center max-w-lg">
            <div className="glass-card p-10 mb-6" style={{ background: 'rgba(129,140,248,0.08)', borderColor: 'rgba(129,140,248,0.2)' }}>
              <AnimatePresence mode="wait">
                <motion.p key={affIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                  className="font-display text-2xl font-semibold text-white leading-relaxed">
                  "{AFFIRMATIONS[affIndex]}"
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="flex justify-center gap-2">
              {AFFIRMATIONS.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === affIndex ? 'bg-indigo-400' : 'bg-white/20'}`} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="flex gap-3 mt-10 flex-wrap justify-center">
        <button onClick={() => navigate('/app/chatbot')} className="btn-primary px-6 py-3">Talk to AI 💙</button>
        <button onClick={() => navigate('/app')} className="btn-glass px-6 py-3">Return to App</button>
      </div>

      <p className="text-slate-600 text-xs text-center mt-6 max-w-sm">
        If you're in crisis, please reach out to a mental health professional or emergency services.
      </p>
    </div>
  );
}
