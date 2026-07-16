import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import toast from 'react-hot-toast';
import { RiDownload2Line, RiRefreshLine } from 'react-icons/ri';

const MOOD_COLORS = { amazing: '#4ade80', happy: '#86efac', good: '#67e8f9', okay: '#fbbf24', sad: '#60a5fa', anxious: '#f472b6', stressed: '#f87171', exhausted: '#a78bfa', angry: '#fb923c' };

const BURNOUT_COLORS = { low: '#4ade80', moderate: '#fbbf24', high: '#fb923c', critical: '#f87171' };

export default function Analytics() {
  const [data, setData] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState(30);

  useEffect(() => { loadData(); }, [timeRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, insightsRes] = await Promise.allSettled([
        api.get('/analytics/dashboard'),
        api.get('/analytics/insights'),
      ]);
      if (dashRes.status === 'fulfilled') setData(dashRes.value.data);
      if (insightsRes.status === 'fulfilled') setInsights(insightsRes.value.data.insights);
    } catch {}
    setLoading(false);
  };

  const downloadPDF = async () => {
    try {
      const { data: reportData } = await api.get('/reports/weekly');
      const doc = new jsPDF();
      doc.setFillColor(15, 15, 35);
      doc.rect(0, 0, 210, 297, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.text('SoulSpace Wellness Report', 20, 30);
      doc.setFontSize(12);
      doc.setTextColor(148, 163, 184);
      doc.text(`${reportData.user.name} · ${new Date().toLocaleDateString()}`, 20, 42);
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text('Weekly Summary', 20, 60);
      doc.autoTable({
        startY: 65,
        head: [['Metric', 'Value']],
        body: [
          ['Avg Mood Score', `${reportData.moodSummary.avg}/9`],
          ['Total Focus Hours', `${reportData.focusSummary.totalHours}h`],
          ['Focus Sessions', reportData.focusSummary.sessions],
          ['Journal Entries', reportData.journalSummary.count],
          ['Words Written', reportData.journalSummary.totalWords],
        ],
        styles: { fillColor: [20, 20, 50], textColor: [226, 232, 240] },
        headStyles: { fillColor: [99, 102, 241] },
      });
      doc.save('soulspace-report.pdf');
      toast.success('PDF report downloaded! 📄');
    } catch { toast.error('Failed to generate report'); }
  };

  const moodPieData = data ? Object.entries(data.moodDistribution || {}).map(([name, value]) => ({ name, value, color: MOOD_COLORS[name] })).filter(d => d.value > 0) : [];
  const focusChartData = data ? Object.entries(data.focusByDay || {}).slice(-14).map(([date, mins]) => ({ date: date.slice(5), hours: Math.round(mins / 60 * 10) / 10 })) : [];

  const radarData = data ? [
    { subject: 'Mood', A: Math.round((data.summary?.avgMoodScore / 9) * 100) || 0 },
    { subject: 'Focus', A: Math.min(100, Math.round((data.summary?.totalFocusHours / 8) * 100)) || 0 },
    { subject: 'Habits', A: data.summary?.habitCompletionRate || 0 },
    { subject: 'Journal', A: Math.min(100, (data.summary?.journalCount / 7) * 100) || 0 },
    { subject: 'Wellness', A: data.summary?.wellnessScore || 0 },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Wellness Analytics 📊</h1>
          <p className="text-slate-400 text-sm mt-1">Deep insights into your emotional and productivity patterns</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadData} className="btn-glass flex items-center gap-2 text-sm px-3 py-2"><RiRefreshLine size={16} /></button>
          <button onClick={downloadPDF} className="btn-primary flex items-center gap-2 text-sm px-4 py-2"><RiDownload2Line size={16} /> PDF Report</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {loading ? Array(6).fill(0).map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />) : [
          { label: 'Wellness', value: `${data?.summary?.wellnessScore || 0}%`, color: '#818cf8' },
          { label: 'Avg Mood', value: `${data?.summary?.avgMoodScore?.toFixed(1) || 0}/9`, color: '#4ade80' },
          { label: 'Focus Hrs', value: `${data?.summary?.totalFocusHours || 0}h`, color: '#38bdf8' },
          { label: 'Habits', value: `${data?.summary?.habitCompletionRate || 0}%`, color: '#fbbf24' },
          { label: 'Journals', value: data?.summary?.journalCount || 0, color: '#f472b6' },
          { label: 'Burnout', value: data?.summary?.burnoutRisk || 'Low', color: BURNOUT_COLORS[data?.summary?.burnoutRisk] || '#4ade80' },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 text-center">
            <div className="text-xl font-bold font-display" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-1 capitalize">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Wellness Radar</h2>
          {loading ? <div className="skeleton h-52 rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <Radar name="Wellness" dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Mood Distribution Pie */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Mood Distribution</h2>
          {loading ? <div className="skeleton h-52 rounded-xl" /> : moodPieData.length === 0 ? (
            <p className="text-slate-500 text-center py-16">No mood data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={moodPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {moodPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.95)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 12 }} />
                <Legend formatter={v => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Focus Chart */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Daily Focus Hours</h2>
          {loading ? <div className="skeleton h-52 rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={focusChartData}>
                <defs>
                  <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.95)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 12 }} />
                <Area type="monotone" dataKey="hours" stroke="#38bdf8" fill="url(#focusGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* AI Insights */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">🤖 AI Wellness Insights</h2>
          {loading ? <div className="space-y-3">{Array(3).fill(0).map((_,i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div> : (
            <div className="space-y-3">
              {[...(insights?.stressPatterns || []), ...(insights?.happyPeriods || []), ...(insights?.recommendations || [])].slice(0, 5).map((item, i) => (
                <div key={i} className="glass rounded-xl p-3 flex gap-3">
                  <span className="flex-shrink-0 text-lg">{'💡✨⚡🌟🎯'[i] || '💡'}</span>
                  <p className="text-sm text-slate-300 leading-relaxed">{item}</p>
                </div>
              ))}
              {!insights && <p className="text-slate-500 text-sm text-center py-4">Keep logging data for AI insights to appear</p>}
            </div>
          )}
        </div>
      </div>

      {/* Burnout Score */}
      {data?.summary?.burnoutScore !== undefined && (
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">⚠️ Burnout Risk Assessment</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Burnout Risk Level</span>
                <span className="font-semibold capitalize" style={{ color: BURNOUT_COLORS[data.summary.burnoutRisk] }}>
                  {data.summary.burnoutRisk}
                </span>
              </div>
              <div className="h-3 glass rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.summary.burnoutScore}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: BURNOUT_COLORS[data.summary.burnoutRisk] }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>Low Risk</span><span>Critical</span></div>
            </div>
            <div className="text-4xl font-bold" style={{ color: BURNOUT_COLORS[data.summary.burnoutRisk] }}>
              {data.summary.burnoutScore}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
