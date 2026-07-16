import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { RiPlayLine, RiPauseLine, RiSkipForwardLine, RiMusicLine } from 'react-icons/ri';

const TIMER_MODES = [
  { id: 'pomodoro', label: 'Pomodoro', duration: 25, emoji: '🍅', color: '#f87171' },
  { id: 'short_break', label: 'Short Break', duration: 5, emoji: '☕', color: '#4ade80' },
  { id: 'long_break', label: 'Long Break', duration: 15, emoji: '🌿', color: '#38bdf8' },
  { id: 'deep_work', label: 'Deep Work', duration: 90, emoji: '⚡', color: '#fbbf24' },
];

const SOUNDS = [
  { id: 'none', label: 'None', emoji: '🔇' },
  { id: 'rain', label: 'Rain', emoji: '🌧️' },
  { id: 'forest', label: 'Forest', emoji: '🌲' },
  { id: 'cafe', label: 'Café', emoji: '☕' },
  { id: 'white_noise', label: 'White Noise', emoji: '〰️' },
];

export default function FocusTimer() {
  const [mode, setMode] = useState(TIMER_MODES[0]);
  const [customMins, setCustomMins] = useState('');
  const [timeLeft, setTimeLeft] = useState(TIMER_MODES[0].duration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sound, setSound] = useState('none');
  const [task, setTask] = useState('');
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [analytics, setAnalytics] = useState([]);
  const [stats, setStats] = useState({});
  const [sessionStart, setSessionStart] = useState(null);
  const intervalRef = useRef(null);

  const totalDuration = (customMins ? parseInt(customMins) : mode.duration) * 60;
  const progress = ((totalDuration - timeLeft) / totalDuration) * 100;
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const circumference = 2 * Math.PI * 90;

  useEffect(() => { loadAnalytics(); }, []);

  useEffect(() => {
    setTimeLeft((customMins ? parseInt(customMins) : mode.duration) * 60);
    setIsRunning(false);
    clearInterval(intervalRef.current);
  }, [mode, customMins]);

  const loadAnalytics = async () => {
    try {
      const { data } = await api.get('/focus/analytics?days=7');
      setAnalytics(data.analytics || []);
      const statsRes = await api.get('/focus?days=30');
      setStats(statsRes.data.stats || {});
    } catch {}
  };

  const startSession = async () => {
    try {
      const { data } = await api.post('/focus/start', { type: mode.id, duration: customMins || mode.duration, task, ambientSound: sound });
      setSessionId(data.session._id);
      setSessionStart(Date.now());
    } catch {}
  };

  const completeSession = async () => {
    if (!sessionId) return;
    const actual = Math.round((Date.now() - sessionStart) / 60000);
    try {
      await api.put(`/focus/${sessionId}/complete`, { actualDuration: actual });
      toast.success(`Session complete! +${actual} min focused 🎉`);
      if (mode.id === 'pomodoro') setPomodoroCount(c => c + 1);
      setSessionId(null);
      loadAnalytics();
    } catch {}
  };

  const toggle = async () => {
    if (!isRunning) {
      if (!sessionId) await startSession();
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
      setIsRunning(false);
    }
  };

  const skip = async () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    if (sessionId) await completeSession();
    setTimeLeft(totalDuration);
  };

  const analyticsData = analytics.map(a => ({ date: a._id?.slice(5), hours: Math.round(a.totalMinutes / 60 * 10) / 10, sessions: a.sessions }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Focus Timer ⚡</h1>
        <p className="text-slate-400 text-sm mt-1">Deep work sessions with Pomodoro technique</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Hours', value: `${Math.round((stats.totalMinutes || 0) / 60 * 10) / 10}h` },
          { label: 'Sessions', value: stats.totalSessions || 0 },
          { label: 'Avg Rating', value: stats.avgProductivity ? `${Math.round(stats.avgProductivity * 10) / 10}/5` : '—' },
          { label: "Today's 🍅", value: pomodoroCount },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 text-center">
            <div className="text-2xl font-bold font-display text-white">{s.value}</div>
            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timer */}
        <div className="glass-card p-6 flex flex-col items-center">
          {/* Mode selector */}
          <div className="flex gap-2 mb-6 flex-wrap justify-center">
            {TIMER_MODES.map(m => (
              <button key={m.id} onClick={() => setMode(m)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${mode.id === m.id ? 'text-white' : 'text-slate-400 glass hover:text-white'}`}
                style={mode.id === m.id ? { background: `${m.color}25`, border: `1px solid ${m.color}50`, color: m.color } : {}}>
                {m.emoji} {m.label}
              </button>
            ))}
          </div>

          {/* Ring Timer */}
          <div className="relative w-52 h-52 mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
              <circle cx="100" cy="100" r="90" fill="none" stroke={mode.color} strokeWidth="6"
                strokeLinecap="round" strokeDasharray={circumference}
                strokeDashoffset={circumference - (circumference * progress / 100)}
                style={{ transition: 'stroke-dashoffset 1s linear', filter: `drop-shadow(0 0 8px ${mode.color})` }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl mb-1">{mode.emoji}</div>
              <div className="font-display text-4xl font-bold text-white">{mins}:{secs}</div>
              <div className="text-sm text-slate-400 mt-1">{mode.label}</div>
            </div>
          </div>

          {/* Task input */}
          <input value={task} onChange={e => setTask(e.target.value)} placeholder="What are you working on? (optional)"
            className="input-glass mb-4 text-sm" id="focus-task" />

          {/* Controls */}
          <div className="flex gap-3">
            <button onClick={toggle}
              className="w-14 h-14 rounded-full flex items-center justify-center text-white transition-all hover:scale-105"
              style={{ background: `linear-gradient(135deg, ${mode.color}cc, ${mode.color}80)`, boxShadow: `0 0 25px ${mode.color}50` }}>
              {isRunning ? <RiPauseLine size={24} /> : <RiPlayLine size={24} />}
            </button>
            <button onClick={skip} className="w-14 h-14 glass rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
              <RiSkipForwardLine size={22} />
            </button>
          </div>

          {/* Pomodoro dots */}
          <div className="flex gap-2 mt-6">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full transition-all ${i < (pomodoroCount % 4) ? 'bg-red-400' : 'bg-white/10'}`} />
            ))}
            <span className="text-xs text-slate-400 ml-2">🍅 {pomodoroCount} today</span>
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Ambient Sound */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><RiMusicLine size={16} className="text-indigo-400" /> Ambient Sound</h3>
            <div className="grid grid-cols-5 gap-2">
              {SOUNDS.map(s => (
                <button key={s.id} onClick={() => setSound(s.id)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs transition-all ${sound === s.id ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300' : 'glass text-slate-400 hover:text-white'}`}>
                  <span className="text-xl">{s.emoji}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom duration */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white mb-3">Custom Duration</h3>
            <div className="flex gap-3">
              <input type="number" value={customMins} onChange={e => setCustomMins(e.target.value)} placeholder="Minutes"
                className="input-glass" min="1" max="180" id="custom-duration" />
              <button onClick={() => setCustomMins('')} className="btn-glass px-4">Reset</button>
            </div>
          </div>

          {/* Focus chart */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white mb-4">Focus Hours (7 days)</h3>
            {analyticsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={analyticsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.95)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 12 }} />
                  <Bar dataKey="hours" fill="#818cf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-slate-500 text-sm text-center py-6">Start a session to see analytics</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
