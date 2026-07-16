import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiFireLine, RiCheckLine, RiDeleteBin6Line, RiEditLine } from 'react-icons/ri';

const PRESET_HABITS = [
  { name: 'Drink 8 glasses of water', icon: '💧', category: 'water', targetValue: 8, targetUnit: 'glasses', color: '#38bdf8' },
  { name: '7-8 hours of sleep', icon: '😴', category: 'sleep', targetValue: 1, targetUnit: 'times', color: '#a78bfa' },
  { name: 'Exercise 30 minutes', icon: '🏃', category: 'exercise', targetValue: 30, targetUnit: 'mins', color: '#4ade80' },
  { name: 'Meditate 10 minutes', icon: '🧘', category: 'meditation', targetValue: 10, targetUnit: 'mins', color: '#818cf8' },
  { name: 'Read 20 pages', icon: '📚', category: 'reading', targetValue: 20, targetUnit: 'pages', color: '#fb923c' },
  { name: 'Limit screen time to 3h', icon: '📱', category: 'screentime', targetValue: 3, targetUnit: 'hours', color: '#f472b6' },
];

const BADGE_EMOJIS = { 7: '🥉', 14: '🥈', 30: '🥇', 60: '🏆', 100: '👑' };

function ProgressRing({ value, max, color, size = 60 }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5" />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="5"
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - circ * pct}
        style={{ transition: 'stroke-dashoffset 0.5s ease', filter: `drop-shadow(0 0 4px ${color}90)` }} />
    </svg>
  );
}

export default function HabitTracker() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', icon: '⭐', category: 'custom', targetValue: 1, targetUnit: 'times', color: '#818cf8' });
  const [todayLogs, setTodayLogs] = useState({});

  useEffect(() => { loadHabits(); }, []);

  const loadHabits = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/habits');
      setHabits(data.habits);
      // Build today's log map
      const today = new Date().toDateString();
      const logs = {};
      data.habits.forEach(h => {
        const todayLog = h.logs?.find(l => new Date(l.date).toDateString() === today);
        logs[h._id] = todayLog;
      });
      setTodayLogs(logs);
    } catch {}
    setLoading(false);
  };

  const logHabit = async (habitId, value = 1) => {
    try {
      const { data } = await api.post(`/habits/${habitId}/log`, { date: new Date(), value });
      toast.success('Habit logged! 🔥');
      setHabits(prev => prev.map(h => h._id === habitId ? data.habit : h));
      const todayLog = data.habit.logs?.find(l => new Date(l.date).toDateString() === new Date().toDateString());
      setTodayLogs(prev => ({ ...prev, [habitId]: todayLog }));
    } catch { toast.error('Failed to log habit'); }
  };

  const addHabit = async (preset = null) => {
    try {
      const habitData = preset || form;
      const { data } = await api.post('/habits', habitData);
      setHabits(prev => [...prev, data.habit]);
      setShowAdd(false);
      setForm({ name: '', icon: '⭐', category: 'custom', targetValue: 1, targetUnit: 'times', color: '#818cf8' });
      toast.success('Habit added! 🌱');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to add'); }
  };

  const deleteHabit = async (id) => {
    try {
      await api.delete(`/habits/${id}`);
      setHabits(prev => prev.filter(h => h._id !== id));
      toast.success('Habit removed');
    } catch { toast.error('Failed to remove'); }
  };

  const getBadge = (streak) => {
    const badges = Object.keys(BADGE_EMOJIS).map(Number).sort((a,b) => b - a);
    const earned = badges.find(b => streak >= b);
    return earned ? BADGE_EMOJIS[earned] : null;
  };

  const totalCompletedToday = Object.values(todayLogs).filter(l => l?.completed).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Habit Tracker 🌱</h1>
          <p className="text-slate-400 text-sm mt-1">Build consistency, one day at a time</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 px-4 py-2" id="add-habit-btn">
          <RiAddLine size={18} /> Add Habit
        </button>
      </div>

      {/* Today's progress */}
      <div className="glass-card p-5 flex items-center gap-5">
        <ProgressRing value={totalCompletedToday} max={Math.max(habits.length, 1)} color="#818cf8" size={72} />
        <div>
          <p className="text-2xl font-bold text-white">{totalCompletedToday}/{habits.length}</p>
          <p className="text-slate-400 text-sm">Habits completed today</p>
          {totalCompletedToday === habits.length && habits.length > 0 && (
            <p className="text-green-400 text-sm font-medium mt-1">🎉 Perfect day!</p>
          )}
        </div>
        <div className="ml-auto text-right">
          <p className="text-3xl">{habits.reduce((sum, h) => sum + h.currentStreak, 0) > 0 ? '🔥' : '💤'}</p>
          <p className="text-xs text-slate-400">Total streak days: {habits.reduce((sum, h) => sum + h.currentStreak, 0)}</p>
        </div>
      </div>

      {/* Habits Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      ) : habits.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="text-5xl mb-4">🌱</div>
          <p className="text-white font-semibold mb-2">No habits yet</p>
          <p className="text-slate-400 text-sm mb-6">Start with a preset or create your own</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {PRESET_HABITS.slice(0, 3).map(p => (
              <button key={p.name} onClick={() => addHabit(p)} className="glass-card p-3 text-sm flex items-center gap-2 hover:border-indigo-500/30 transition-all">
                <span className="text-xl">{p.icon}</span> <span className="text-slate-300">{p.name.split(' ').slice(0, 3).join(' ')}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {habits.map((habit, i) => {
            const todayLog = todayLogs[habit._id];
            const completed = todayLog?.completed;
            const badge = getBadge(habit.currentStreak);
            return (
              <motion.div key={habit._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`glass-card p-5 transition-all ${completed ? 'border-green-500/30' : ''}`}
                style={completed ? { background: 'rgba(74,222,128,0.04)' } : {}}>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 flex flex-col items-center gap-2">
                    <ProgressRing value={completed ? habit.targetValue : (todayLog?.value || 0)} max={habit.targetValue} color={habit.color} size={56} />
                    <span className="text-xl">{habit.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-white truncate">{habit.name}</h3>
                      {badge && <span title={`${habit.currentStreak} day streak!`}>{badge}</span>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><RiFireLine size={12} className="text-orange-400" />{habit.currentStreak} day streak</span>
                      <span>Best: {habit.longestStreak}d</span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => logHabit(habit._id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${completed ? 'text-green-300 bg-green-500/15 border border-green-500/30' : 'btn-glass hover:bg-indigo-500/15'}`}
                        id={`log-habit-${habit._id}`}>
                        <RiCheckLine size={14} />
                        {completed ? 'Done ✓' : 'Mark Done'}
                      </button>
                      <button onClick={() => deleteHabit(habit._id)} className="p-1.5 text-slate-600 hover:text-red-400 transition-colors"><RiDeleteBin6Line size={14} /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Habit Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
              className="glass-card p-6 w-full max-w-md">
              <h2 className="font-display font-bold text-xl text-white mb-4">Add New Habit</h2>

              {/* Presets */}
              <p className="text-sm text-slate-400 mb-3">Quick add presets:</p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {PRESET_HABITS.map(p => (
                  <button key={p.name} onClick={() => addHabit(p)} className="glass p-2 flex items-center gap-2 text-xs text-slate-300 hover:text-white rounded-xl transition-all hover:bg-white/10">
                    <span>{p.icon}</span> <span className="truncate">{p.name.slice(0, 25)}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-white/10" /> <span className="text-slate-500 text-xs">or custom</span> <div className="flex-1 h-px bg-white/10" />
              </div>

              <div className="space-y-3">
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Habit name" className="input-glass" />
                <div className="flex gap-2">
                  <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} placeholder="Emoji" className="input-glass w-20 text-center" />
                  <input type="number" value={form.targetValue} onChange={e => setForm({ ...form, targetValue: +e.target.value })} placeholder="Target" className="input-glass" />
                  <input value={form.targetUnit} onChange={e => setForm({ ...form, targetUnit: e.target.value })} placeholder="Unit" className="input-glass" />
                </div>
                <input type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} className="w-full h-10 rounded-xl border border-white/10 bg-transparent cursor-pointer" />
                <div className="flex gap-2">
                  <button onClick={() => addHabit()} disabled={!form.name} className="btn-primary flex-1 py-2">Add Habit</button>
                  <button onClick={() => setShowAdd(false)} className="btn-glass px-4 py-2">Cancel</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
