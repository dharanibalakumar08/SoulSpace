import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore, useThemeStore } from '../store/index';
import api from '../services/api';
import toast from 'react-hot-toast';
import { RiUserLine, RiLockLine, RiNotificationLine, RiPaletteLine, RiSaveLine } from 'react-icons/ri';

const THEMES = [
  { id: 'ocean', label: 'Calm Ocean', emoji: '🌊', desc: 'Deep blues and indigos' },
  { id: 'forest', label: 'Forest', emoji: '🌲', desc: 'Earthy greens' },
  { id: 'zen', label: 'Dark Zen', emoji: '🌑', desc: 'Mystical purples' },
  { id: 'sunrise', label: 'Sunrise', emoji: '☀️', desc: 'Warm oranges' },
];

const AVATAR_MOODS = ['😊', '😌', '🤩', '😐', '😔', '😤', '🥱'];

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', timezone: user?.timezone || 'UTC' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmNew: '' });
  const [saving, setSaving] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.error || 'Update failed'); }
    setSaving(false);
  };

  const changePassword = async () => {
    if (passwords.newPassword !== passwords.confirmNew) { toast.error('Passwords do not match'); return; }
    if (passwords.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirmNew: '' });
    } catch (err) { toast.error(err.response?.data?.error || 'Password change failed'); }
    setSaving(false);
  };

  const tabs = [
    { id: 'profile', icon: RiUserLine, label: 'Profile' },
    { id: 'appearance', icon: RiPaletteLine, label: 'Appearance' },
    { id: 'security', icon: RiLockLine, label: 'Security' },
    { id: 'notifications', icon: RiNotificationLine, label: 'Notifications' },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Profile & Settings ⚙️</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      {/* Avatar section */}
      <div className="glass-card p-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white flex-shrink-0">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-white">{user?.name}</h2>
          <p className="text-slate-400 text-sm">{user?.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs glass px-2 py-1 rounded-full text-slate-400 capitalize">Theme: {theme}</span>
            <span className="text-xs glass px-2 py-1 rounded-full text-slate-400">Wellness: {user?.wellnessScore || 72}%</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === t.id ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/35' : 'glass text-slate-400 hover:text-white'}`}>
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-glass" id="profile-name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Bio</label>
            <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3}
              className="input-glass resize-none" placeholder="Tell us about yourself..." id="profile-bio" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Timezone</label>
            <select value={form.timezone} onChange={e => setForm({ ...form, timezone: e.target.value })} className="input-glass">
              {['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'].map(tz => (
                <option key={tz} value={tz} className="bg-gray-900">{tz}</option>
              ))}
            </select>
          </div>
          <button onClick={saveProfile} disabled={saving} className="btn-primary flex items-center gap-2 px-6 py-2.5">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <RiSaveLine size={16} />}
            Save Changes
          </button>
        </motion.div>
      )}

      {/* Appearance Tab */}
      {tab === 'appearance' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
          <h3 className="font-semibold text-white mb-4">Choose Theme</h3>
          <div className="grid grid-cols-2 gap-3">
            {THEMES.map(t => (
              <button key={t.id} onClick={() => setTheme(t.id)}
                className={`glass-card p-5 text-left transition-all ${theme === t.id ? 'border-indigo-500/50 bg-indigo-500/10' : ''}`}>
                <div className="text-3xl mb-2">{t.emoji}</div>
                <div className="font-semibold text-white text-sm">{t.label}</div>
                <div className="text-xs text-slate-400 mt-1">{t.desc}</div>
                {theme === t.id && <div className="text-xs text-indigo-400 mt-2">✓ Active</div>}
              </button>
            ))}
          </div>

          <h3 className="font-semibold text-white mb-4 mt-6">Emotional Avatar Mood</h3>
          <div className="flex gap-3 flex-wrap">
            {AVATAR_MOODS.map(m => (
              <button key={m} className="w-12 h-12 text-2xl glass rounded-xl hover:scale-110 transition-transform">{m}</button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 space-y-4">
          <h3 className="font-semibold text-white mb-2">Change Password</h3>
          {[
            { key: 'currentPassword', label: 'Current Password', id: 'current-pass' },
            { key: 'newPassword', label: 'New Password', id: 'new-pass' },
            { key: 'confirmNew', label: 'Confirm New Password', id: 'confirm-pass' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-slate-300 mb-2">{f.label}</label>
              <input type="password" id={f.id} value={passwords[f.key]}
                onChange={e => setPasswords({ ...passwords, [f.key]: e.target.value })} className="input-glass" />
            </div>
          ))}
          <button onClick={changePassword} disabled={saving} className="btn-primary flex items-center gap-2 px-6 py-2.5">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <RiLockLine size={16} />}
            Update Password
          </button>
        </motion.div>
      )}

      {/* Notifications Tab */}
      {tab === 'notifications' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 space-y-4">
          <h3 className="font-semibold text-white mb-2">Notification Preferences</h3>
          {[
            { key: 'moodReminder', label: 'Daily Mood Reminder', desc: 'Get reminded to log your mood' },
            { key: 'meditationReminder', label: 'Meditation Reminder', desc: 'Daily meditation prompt' },
            { key: 'journalReminder', label: 'Journal Reminder', desc: 'Weekly journaling nudge' },
          ].map(n => (
            <div key={n.key} className="flex items-center justify-between glass rounded-xl p-4">
              <div>
                <p className="font-medium text-white text-sm">{n.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{n.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-600 rounded-full peer peer-checked:bg-indigo-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
