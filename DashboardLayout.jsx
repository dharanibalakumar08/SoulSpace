import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore, useThemeStore, useUIStore } from '../../store/index';
import {
  RiDashboardLine, RiEmotionLine, RiBookOpenLine, RiLeafLine,
  RiTimerLine, RiRobot2Line, RiCommunityLine, RiBarChartLine,
  RiUserLine, RiMenuLine, RiCloseLine, RiHeartPulseLine,
  RiAlarmWarningLine, RiGroupLine, RiSettings3Line,
  RiMoonLine, RiSunLine, RiWaterDropLine, RiCameraLine
} from 'react-icons/ri';
import { useUIStore as useUI } from '../../store/index';

const NAV_ITEMS = [
  { to: '/app', icon: RiDashboardLine, label: 'Dashboard', exact: true },
  { to: '/app/mood', icon: RiEmotionLine, label: 'Mood Tracker' },
  { to: '/app/journal', icon: RiBookOpenLine, label: 'Journal' },
  { to: '/app/meditation', icon: RiLeafLine, label: 'Meditation' },
  { to: '/app/focus', icon: RiTimerLine, label: 'Focus Timer' },
  { to: '/app/habits', icon: RiWaterDropLine, label: 'Habits' },
  { to: '/app/chatbot', icon: RiRobot2Line, label: 'AI Assistant' },
  { to: '/app/analytics', icon: RiBarChartLine, label: 'Analytics' },
  { to: '/app/community', icon: RiCommunityLine, label: 'Community' },
  { to: '/app/peer-support', icon: RiGroupLine, label: 'Peer Support' },
  { to: '/app/face-detect', icon: RiCameraLine, label: 'Face Detect' },
  { to: '/app/profile', icon: RiUserLine, label: 'Profile' },
];

const THEMES = [
  { id: 'ocean', label: '🌊 Ocean', color: '#818cf8' },
  { id: 'forest', label: '🌲 Forest', color: '#4ade80' },
  { id: 'zen', label: '🌑 Dark Zen', color: '#c084fc' },
  { id: 'sunrise', label: '☀️ Sunrise', color: '#fb923c' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const [showThemes, setShowThemes] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="flex h-screen overflow-hidden animated-bg">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed md:relative z-40 h-full w-64 flex-shrink-0 glass-dark border-r border-white/10 flex flex-col"
          >
            {/* Logo */}
            <div className="p-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg">
                  🌊
                </div>
                <span className="font-display font-bold text-xl gradient-text-purple">SoulSpace</span>
              </div>
            </div>

            {/* User Badge */}
            <div className="px-4 pt-4 pb-2">
              <div className="glass rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
              {NAV_ITEMS.map(({ to, icon: Icon, label, exact }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={exact}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Bottom Controls */}
            <div className="p-3 border-t border-white/10 space-y-2">
              {/* Theme Switcher */}
              <div className="relative">
                <button
                  onClick={() => setShowThemes(!showThemes)}
                  className="sidebar-link w-full"
                  id="theme-switcher-btn"
                >
                  <RiSettings3Line size={18} />
                  <span>Theme</span>
                  <span className="ml-auto text-xs" style={{ color: THEMES.find(t => t.id === theme)?.color }}>
                    {THEMES.find(t => t.id === theme)?.label.split(' ')[0]}
                  </span>
                </button>
                <AnimatePresence>
                  {showThemes && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute bottom-full left-0 right-0 mb-2 glass-dark rounded-xl p-2 space-y-1"
                    >
                      {THEMES.map(t => (
                        <button
                          key={t.id}
                          onClick={() => { setTheme(t.id); setShowThemes(false); }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${theme === t.id ? 'bg-white/10 font-semibold' : 'hover:bg-white/05'}`}
                          style={{ color: theme === t.id ? t.color : '#94a3b8' }}
                        >
                          {t.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Emergency button */}
              <button
                onClick={() => navigate('/emergency')}
                className="sidebar-link w-full text-rose-400 hover:bg-rose-500/10"
                id="emergency-btn"
              >
                <RiAlarmWarningLine size={18} />
                <span>Emergency Calm</span>
              </button>

              {/* Logout */}
              <button onClick={handleLogout} className="sidebar-link w-full text-slate-500 hover:text-rose-400" id="logout-btn">
                <RiCloseLine size={18} />
                <span>Logout</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Mobile Overlay ──────────────────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 glass-dark border-b border-white/10 flex items-center justify-between px-4 flex-shrink-0">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-xl hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
            id="sidebar-toggle"
          >
            {sidebarOpen ? <RiCloseLine size={22} /> : <RiMenuLine size={22} />}
          </button>

          <div className="flex items-center gap-3">
            {/* Wellness Score */}
            <div className="hidden sm:flex items-center gap-2 glass rounded-full px-4 py-1.5">
              <RiHeartPulseLine size={16} className="text-rose-400" />
              <span className="text-xs font-medium text-slate-300">
                Wellness: <span className="text-white font-bold">{user?.wellnessScore || 72}</span>
              </span>
            </div>
            {/* Avatar */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white cursor-pointer"
              onClick={() => navigate('/app/profile')}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
