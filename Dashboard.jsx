import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore, useMoodStore } from '../store/index';
import api from '../services/api';
import { Link } from 'react-router-dom';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { RiHeartPulseLine, RiTimerLine, RiBookOpenLine, RiLeafLine, RiFireLine, RiArrowRightLine, RiRobot2Line } from 'react-icons/ri';

const MOOD_EMOJIS = { amazing: '🤩', happy: '😊', good: '🙂', okay: '😐', sad: '😢', anxious: '😰', stressed: '😤', exhausted: '😴', angry: '😠' };
const MOOD_COLORS = { amazing: '#4ade80', happy: '#86efac', good: '#67e8f9', okay: '#fbbf24', sad: '#60a5fa', anxious: '#f472b6', stressed: '#f87171', exhausted: '#a78bfa', angry: '#fb923c' };

const StatCard = ({ icon: Icon, label, value, sub, color, to }) => (
  <motion.div whileHover={{ scale: 1.02, y: -2 }} className="glass-card p-5">
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
        <Icon size={20} style={{ color }} />
      </div>
      {to && <Link to={to} className="text-slate-500 hover:text-indigo-400 transition-colors"><RiArrowRightLine size={16} /></Link>}
    </div>
    <div className="text-2xl font-bold font-display text-white">{value}</div>
    <div className="text-sm text-slate-400 mt-0.5">{label}</div>
    {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
  </motion.div>
);

export default function Dashboard() {
  const { user } = useAuthStore();
  const [analytics, setAnalytics] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const { todayMood, fetchTodayMood } = useMoodStore();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [analyticsRes, insightsRes] = await Promise.allSettled([
          api.get('/analytics/dashboard'),
          api.get('/analytics/insights'),
        ]);
        if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value.data);
        if (insightsRes.status === 'fulfilled') setInsights(insightsRes.value.data.insights);
      } catch (e) { /* silent */ }
      await fetchTodayMood();
      setLoading(false);
    };
    load();
  }, []);

  const radarData = analytics ? [
    { subject: 'Mood', A: Math.round((analytics.summary?.avgMoodScore / 9) * 100) || 60 },
    { subject: 'Focus', A: Math.min(100, Math.round((analytics.summary?.totalFocusHours / 8) * 100)) || 45 },
    { subject: 'Habits', A: analytics.summary?.habitCompletionRate || 50 },
    { subject: 'Journal', A: Math.min(100, (analytics.summary?.journalCount / 7) * 100) || 30 },
    { subject: 'Wellness', A: analytics.summary?.wellnessScore || 65 },
  ] : [];

  const burnoutColors = { low: '#4ade80', moderate: '#fbbf24', high: '#fb923c', critical: '#f87171' };
  const burnoutRisk = analytics?.summary?.burnoutRisk || 'low';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {todayMood && (
          <div className="glass rounded-2xl px-4 py-2 text-center">
            <div className="text-2xl">{MOOD_EMOJIS[todayMood.mood]}</div>
            <div className="text-xs text-slate-400 capitalize">{todayMood.mood}</div>
          </div>
        )}
      </div>

      {/* Burnout Alert */}
      {(burnoutRisk === 'high' || burnoutRisk === 'critical') && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4 border border-red-500/30 flex items-center gap-4"
          style={{ background: 'rgba(239,68,68,0.08)' }}>
          <div className="text-3xl">⚠️</div>
          <div className="flex-1">
            <p className="text-red-300 font-semibold">Burnout Risk: <span className="capitalize">{burnoutRisk}</span></p>
            <p className="text-slate-400 text-sm">Your recent patterns suggest high stress. Consider taking a break.</p>
          </div>
          <Link to="/emergency" className="btn-primary text-sm px-4 py-2 bg-red-500/80">Get Help</Link>
        </motion.div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)
        ) : (
          <>
            <StatCard icon={RiHeartPulseLine} label="Wellness Score" value={`${analytics?.summary?.wellnessScore || 0}%`} sub="Overall health" color="#818cf8" to="/app/analytics" />
            <StatCard icon={RiTimerLine} label="Focus Hours" value={`${analytics?.summary?.totalFocusHours || 0}h`} sub="This month" color="#38bdf8" to="/app/focus" />
            <StatCard icon={RiLeafLine} label="Habits Today" value={`${analytics?.summary?.habitCompletionRate || 0}%`} sub="Completion rate" color="#4ade80" to="/app/habits" />
            <StatCard icon={RiBookOpenLine} label="Journals" value={analytics?.summary?.journalCount || 0} sub="This month" color="#f472b6" to="/app/journal" />
          </>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mood Trend Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <RiHeartPulseLine className="text-indigo-400" /> Mood Trend (7 days)
          </h2>
          {loading ? <div className="skeleton h-48 rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={analytics?.weeklyMoodTrend || []}>
                <defs>
                  <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={d => d?.slice(5)} />
                <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.95)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 12 }} labelStyle={{ color: '#94a3b8' }} />
                <Area type="monotone" dataKey="score" stroke="#818cf8" fill="url(#moodGrad)" strokeWidth={2} dot={{ fill: '#818cf8', r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Radar Chart */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-4">Wellness Radar</h2>
          {loading ? <div className="skeleton h-48 rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Radar name="Wellness" dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Quick Actions + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: '/app/mood', icon: '🎭', label: 'Log Mood', color: '#818cf8' },
              { to: '/app/journal', icon: '📖', label: 'Journal', color: '#38bdf8' },
              { to: '/app/meditation', icon: '🧘', label: 'Meditate', color: '#4ade80' },
              { to: '/app/focus', icon: '⏱️', label: 'Focus', color: '#fbbf24' },
              { to: '/app/chatbot', icon: '🤖', label: 'AI Chat', color: '#f472b6' },
              { to: '/emergency', icon: '🆘', label: 'Calm Mode', color: '#f87171' },
            ].map(a => (
              <Link key={a.to} to={a.to}
                className="glass rounded-xl p-4 flex flex-col items-center gap-2 hover:scale-105 transition-transform text-center group">
                <span className="text-2xl group-hover:scale-110 transition-transform">{a.icon}</span>
                <span className="text-xs font-medium text-slate-300">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <RiRobot2Line className="text-indigo-400" /> AI Insights
          </h2>
          {loading ? (
            <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
          ) : (
            <div className="space-y-3">
              {(insights?.stressPatterns || ['Keep logging moods daily for better AI insights', 'Your wellness journey has begun! 🌱']).slice(0, 3).map((insight, i) => (
                <div key={i} className="glass rounded-xl p-3 flex gap-3">
                  <span className="text-lg flex-shrink-0">{'💡✨🎯'[i]}</span>
                  <p className="text-sm text-slate-300 leading-relaxed">{insight}</p>
                </div>
              ))}
              {insights?.burnoutRisk && (
                <div className="glass rounded-xl p-3 flex items-center gap-3" style={{ borderColor: `${burnoutColors[insights.burnoutRisk]}30` }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: burnoutColors[insights.burnoutRisk] }} />
                  <span className="text-sm text-slate-300">Burnout Risk: <span className="font-semibold capitalize" style={{ color: burnoutColors[insights.burnoutRisk] }}>{insights.burnoutRisk}</span></span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
