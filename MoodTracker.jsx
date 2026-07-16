import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { RiAddLine, RiCalendarLine, RiBarChartLine } from 'react-icons/ri';

const MOODS = [
  { id: 'amazing', emoji: '🤩', label: 'Amazing', color: '#4ade80' },
  { id: 'happy', emoji: '😊', label: 'Happy', color: '#86efac' },
  { id: 'good', emoji: '🙂', label: 'Good', color: '#67e8f9' },
  { id: 'okay', emoji: '😐', label: 'Okay', color: '#fbbf24' },
  { id: 'sad', emoji: '😢', label: 'Sad', color: '#60a5fa' },
  { id: 'anxious', emoji: '😰', label: 'Anxious', color: '#f472b6' },
  { id: 'stressed', emoji: '😤', label: 'Stressed', color: '#fb923c' },
  { id: 'exhausted', emoji: '😴', label: 'Exhausted', color: '#a78bfa' },
  { id: 'angry', emoji: '😠', label: 'Angry', color: '#f87171' },
];
const ACTIVITIES = ['work', 'exercise', 'meditation', 'social', 'reading', 'music', 'nature', 'food', 'sleep', 'hobby'];
const MOOD_SCORES = { amazing: 9, happy: 8, good: 7, okay: 5, sad: 3, anxious: 3, stressed: 2, exhausted: 2, angry: 1 };

export default function MoodTracker() {
  const [tab, setTab] = useState('log'); // log | history | calendar
  const [selected, setSelected] = useState(null);
  const [intensity, setIntensity] = useState(5);
  const [notes, setNotes] = useState('');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [moods, setMoods] = useState([]);
  const [trends, setTrends] = useState([]);
  const [calendar, setCalendar] = useState({});
  const [todayMood, setTodayMood] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [todayRes, moodsRes, trendsRes, calRes] = await Promise.allSettled([
        api.get('/mood/today'),
        api.get('/mood?limit=30'),
        api.get('/mood/trends?days=7'),
        api.get('/mood/calendar'),
      ]);
      if (todayRes.status === 'fulfilled') setTodayMood(todayRes.value.data.mood);
      if (moodsRes.status === 'fulfilled') setMoods(moodsRes.value.data.moods);
      if (trendsRes.status === 'fulfilled') setTrends(trendsRes.value.data.trends);
      if (calRes.status === 'fulfilled') setCalendar(calRes.value.data.calendar);
    } catch {}
  };

  const toggleActivity = (a) => setActivities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);

  const handleSubmit = async () => {
    if (!selected) { toast.error('Please select a mood'); return; }
    setLoading(true);
    try {
      const mood = MOODS.find(m => m.id === selected);
      await api.post('/mood', { mood: selected, emoji: mood.emoji, intensity, notes, activities,
        timeOfDay: ['morning','morning','morning','morning','morning','morning','afternoon','afternoon','afternoon','afternoon','afternoon','afternoon','evening','evening','evening','evening','evening','evening','night','night','night','night','night','night'][new Date().getHours()] });
      toast.success('Mood logged! 🎭');
      setSelected(null); setNotes(''); setActivities([]); setIntensity(5);
      loadData();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to log mood'); }
    setLoading(false);
  };

  const heatmapValues = Object.entries(calendar).map(([date, data]) => ({
    date, count: MOOD_SCORES[data.mood] || 5,
  }));

  const trendData = trends.map(t => ({ ...t, date: t.date?.slice(5) }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Mood Tracker 🎭</h1>
          <p className="text-slate-400 text-sm mt-1">Track how you feel, discover patterns</p>
        </div>
        {todayMood && (
          <div className="glass rounded-xl px-4 py-2 text-center">
            <p className="text-xs text-slate-400 mb-1">Today</p>
            <p className="text-2xl">{MOODS.find(m => m.id === todayMood.mood)?.emoji}</p>
            <p className="text-xs text-slate-300 capitalize">{todayMood.mood}</p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 glass-card p-1 rounded-2xl w-fit">
        {[{ id: 'log', icon: RiAddLine, label: 'Log Mood' }, { id: 'history', icon: RiBarChartLine, label: 'Trends' }, { id: 'calendar', icon: RiCalendarLine, label: 'Calendar' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === t.id ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40' : 'text-slate-400 hover:text-white'}`}>
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'log' && (
          <motion.div key="log" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            {/* Mood selector */}
            <div className="glass-card p-6">
              <h2 className="font-semibold text-white mb-5">How are you feeling right now?</h2>
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
                {MOODS.map(m => (
                  <button key={m.id} onClick={() => setSelected(m.id)}
                    className={`mood-btn flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${selected === m.id ? 'selected glass' : 'hover:bg-white/05'}`}
                    style={selected === m.id ? { boxShadow: `0 4px 20px ${m.color}50`, borderColor: `${m.color}60` } : {}}>
                    <span className="text-3xl">{m.emoji}</span>
                    <span className="text-xs text-slate-400">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {selected && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {/* Intensity */}
                <div className="glass-card p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-white">Intensity</h3>
                    <span className="text-2xl font-bold" style={{ color: MOODS.find(m=>m.id===selected)?.color }}>{intensity}/10</span>
                  </div>
                  <input type="range" min="1" max="10" value={intensity} onChange={e => setIntensity(+e.target.value)}
                    className="w-full accent-indigo-500 cursor-pointer" />
                  <div className="flex justify-between text-xs text-slate-500 mt-1"><span>Mild</span><span>Intense</span></div>
                </div>

                {/* Activities */}
                <div className="glass-card p-6">
                  <h3 className="font-semibold text-white mb-4">What were you doing?</h3>
                  <div className="flex flex-wrap gap-2">
                    {ACTIVITIES.map(a => (
                      <button key={a} onClick={() => toggleActivity(a)}
                        className={`px-3 py-1.5 rounded-full text-sm capitalize transition-all ${activities.includes(a) ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40' : 'glass text-slate-400 hover:text-white'}`}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="glass-card p-6">
                  <h3 className="font-semibold text-white mb-3">Notes (optional)</h3>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                    className="input-glass resize-none" placeholder="What's on your mind? Any context for this mood..." />
                </div>

                <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full py-3 text-base">
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Save Mood Entry'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}

        {tab === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="glass-card p-6">
              <h2 className="font-semibold text-white mb-4">Mood Trend (7 days)</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.95)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 12 }} />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {trendData.map((entry, i) => <Cell key={i} fill={MOODS.find(m => m.id === entry.mood)?.color || '#818cf8'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {moods.slice(0, 15).map((m, i) => (
                <motion.div key={m._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="glass-card p-4 flex items-center gap-4">
                  <div className="text-3xl">{MOODS.find(x => x.id === m.mood)?.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold capitalize text-white">{m.mood}</span>
                      <span className="text-xs glass px-2 py-0.5 rounded-full text-slate-400">Intensity: {m.intensity}/10</span>
                    </div>
                    {m.notes && <p className="text-sm text-slate-400 truncate mt-0.5">{m.notes}</p>}
                  </div>
                  <div className="text-xs text-slate-500 flex-shrink-0">{new Date(m.date).toLocaleDateString()}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === 'calendar' && (
          <motion.div key="calendar" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="glass-card p-6">
              <h2 className="font-semibold text-white mb-6">Mood Calendar</h2>
              <CalendarHeatmap
                startDate={new Date(new Date().setFullYear(new Date().getFullYear() - 1))}
                endDate={new Date()}
                values={heatmapValues}
                classForValue={(v) => v ? `color-scale-${Math.min(4, Math.ceil(v.count / 2.5))}` : 'color-empty'}
                tooltipDataAttrs={(v) => ({ 'data-tip': v?.date ? `${v.date}: Score ${v.count}` : 'No data' })}
              />
              <div className="flex items-center gap-3 mt-4 text-xs text-slate-500">
                <span>Less</span>
                {[1,2,3,4].map(i => <div key={i} className={`w-3 h-3 rounded-sm color-scale-${i}`} />)}
                <span>More positive</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
