import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiPlayLine, RiPauseLine, RiRestartLine } from 'react-icons/ri';

const MODES = [
  { id: 'box', label: 'Box Breathing', emoji: '⬜', description: '4-4-4-4 — Calm & Focus', steps: [
    { label: 'Inhale', duration: 4 }, { label: 'Hold', duration: 4 }, { label: 'Exhale', duration: 4 }, { label: 'Hold', duration: 4 }
  ]},
  { id: '478', label: '4-7-8 Breathing', emoji: '🌙', description: '4-7-8 — Deep Relaxation', steps: [
    { label: 'Inhale', duration: 4 }, { label: 'Hold', duration: 7 }, { label: 'Exhale', duration: 8 }
  ]},
  { id: 'relax', label: 'Relaxation', emoji: '🌊', description: '5-5 — Simple Calm', steps: [
    { label: 'Inhale', duration: 5 }, { label: 'Exhale', duration: 5 }
  ]},
  { id: 'sleep', label: 'Sleep Mode', emoji: '😴', description: '4-8 — Fall Asleep Fast', steps: [
    { label: 'Inhale', duration: 4 }, { label: 'Exhale', duration: 8 }
  ]},
];

const CIRCLE_COLORS = {
  Inhale: ['#818cf8', '#a78bfa'],
  Hold: ['#fbbf24', '#f59e0b'],
  Exhale: ['#38bdf8', '#0ea5e9'],
};

export default function Meditation() {
  const [activeMode, setActiveMode] = useState(MODES[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MODES[0].steps[0].duration);
  const [cycles, setCycles] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [circleScale, setCircleScale] = useState(1);
  const intervalRef = useRef(null);
  const totalRef = useRef(null);

  const currentStep = activeMode.steps[stepIndex];

  const stopAll = useCallback(() => {
    clearInterval(intervalRef.current);
    clearInterval(totalRef.current);
  }, []);

  const reset = useCallback(() => {
    stopAll();
    setIsRunning(false);
    setStepIndex(0);
    setTimeLeft(activeMode.steps[0].duration);
    setCycles(0);
    setCircleScale(1);
  }, [activeMode, stopAll]);

  useEffect(() => { reset(); }, [activeMode]);

  useEffect(() => {
    if (!isRunning) return;
    totalRef.current = setInterval(() => setTotalSeconds(s => s + 1), 1000);
    return () => clearInterval(totalRef.current);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    // Animate circle based on step
    const step = activeMode.steps[stepIndex];
    setCircleScale(step.label === 'Inhale' ? 1.35 : step.label === 'Exhale' ? 0.75 : circleScale);

    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          const next = (stepIndex + 1) % activeMode.steps.length;
          setStepIndex(next);
          if (next === 0) setCycles(c => c + 1);
          setTimeLeft(activeMode.steps[next].duration);
          return activeMode.steps[next].duration;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isRunning, stepIndex, activeMode]);

  const toggle = () => {
    if (!isRunning) {
      setIsRunning(true);
    } else {
      stopAll();
      setIsRunning(false);
    }
  };

  const stepColors = CIRCLE_COLORS[currentStep?.label] || ['#818cf8', '#a78bfa'];
  const progress = currentStep ? (1 - timeLeft / currentStep.duration) * 100 : 0;
  const circumference = 2 * Math.PI * 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Meditation & Breathing 🧘</h1>
        <p className="text-slate-400 text-sm mt-1">Breathe, relax, and find your center</p>
      </div>

      {/* Mode selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {MODES.map(m => (
          <button key={m.id} onClick={() => setActiveMode(m)}
            className={`glass-card p-4 text-left transition-all ${activeMode.id === m.id ? 'border-indigo-500/50 bg-indigo-500/10' : ''}`}>
            <div className="text-2xl mb-2">{m.emoji}</div>
            <div className="font-semibold text-white text-sm">{m.label}</div>
            <div className="text-xs text-slate-400 mt-1">{m.description}</div>
          </button>
        ))}
      </div>

      {/* Breathing Circle */}
      <div className="glass-card p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 opacity-20 pointer-events-none transition-all duration-1000"
          style={{ background: `radial-gradient(circle, ${stepColors[0]}40, transparent 70%)` }} />

        {/* Instruction */}
        <AnimatePresence mode="wait">
          <motion.div key={currentStep?.label} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="text-center mb-8">
            <p className="font-display text-3xl font-bold text-white">{currentStep?.label || 'Ready'}</p>
            <p className="text-slate-400 mt-1">{activeMode.description}</p>
          </motion.div>
        </AnimatePresence>

        {/* SVG ring + animated circle */}
        <div className="relative flex items-center justify-center w-56 h-56">
          {/* SVG progress ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 240 240">
            <circle cx="120" cy="120" r="100" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
            <circle cx="120" cy="120" r="100" fill="none" stroke={`url(#grad${stepIndex})`} strokeWidth="4"
              strokeLinecap="round" strokeDasharray={circumference}
              strokeDashoffset={circumference - (circumference * progress / 100)}
              style={{ transition: 'stroke-dashoffset 1s linear' }} />
            <defs>
              <linearGradient id={`grad${stepIndex}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={stepColors[0]} />
                <stop offset="100%" stopColor={stepColors[1]} />
              </linearGradient>
            </defs>
          </svg>

          {/* Inner breathing circle */}
          <motion.div
            animate={{ scale: isRunning ? circleScale : 1 }}
            transition={{ duration: currentStep?.duration || 4, ease: 'easeInOut' }}
            className="w-36 h-36 rounded-full flex items-center justify-center breathing-circle"
            style={{ background: `radial-gradient(circle at 30% 30%, ${stepColors[0]}cc, ${stepColors[1]}80)` }}
          >
            <div className="text-center">
              <div className="font-display text-5xl font-bold text-white">{timeLeft}</div>
              <div className="text-xs text-white/70 mt-1">seconds</div>
            </div>
          </motion.div>
        </div>

        {/* Step indicators */}
        <div className="flex gap-3 mt-8 mb-6">
          {activeMode.steps.map((s, i) => (
            <div key={i} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-all ${i === stepIndex && isRunning ? 'bg-white/10' : ''}`}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: i === stepIndex && isRunning ? stepColors[0] : '#475569' }} />
              <span className="text-xs text-slate-400">{s.label}</span>
              <span className="text-xs text-slate-500">{s.duration}s</span>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button onClick={reset} className="w-12 h-12 glass rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
            <RiRestartLine size={20} />
          </button>
          <button onClick={toggle}
            className="w-16 h-16 rounded-full flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95"
            style={{ background: `linear-gradient(135deg, ${stepColors[0]}, ${stepColors[1]})`, boxShadow: `0 0 30px ${stepColors[0]}60` }}>
            {isRunning ? <RiPauseLine size={28} /> : <RiPlayLine size={28} />}
          </button>
        </div>

        {/* Stats */}
        {(cycles > 0 || totalSeconds > 0) && (
          <div className="flex gap-6 mt-6 text-center">
            <div><p className="text-2xl font-bold text-white">{cycles}</p><p className="text-xs text-slate-400">Cycles</p></div>
            <div><p className="text-2xl font-bold text-white">{Math.floor(totalSeconds / 60)}:{String(totalSeconds % 60).padStart(2, '0')}</p><p className="text-xs text-slate-400">Duration</p></div>
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Find a quiet, comfortable place to sit or lie down', 'Close your eyes and let your shoulders relax', 'Focus only on your breath — thoughts will pass'].map((tip, i) => (
          <div key={i} className="glass-card p-4 flex gap-3">
            <span className="text-xl flex-shrink-0">{'💡🌿✨'[i]}</span>
            <p className="text-sm text-slate-300">{tip}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
