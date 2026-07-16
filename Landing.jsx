import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiHeartPulseLine, RiArrowRightLine, RiStarLine, RiShieldCheckLine, RiRobot2Line } from 'react-icons/ri';

const features = [
  { icon: '🧠', title: 'AI Journaling', desc: 'Write with AI-powered prompts and get emotional insights from your entries.' },
  { icon: '🎭', title: 'Mood Tracking', desc: 'Log moods daily, visualize patterns and get burnout alerts before they happen.' },
  { icon: '🧘', title: 'Guided Meditation', desc: 'Box breathing, 4-7-8 mode, sleep timer with animated breathing guides.' },
  { icon: '⚡', title: 'Pomodoro Focus', desc: 'Deep work sessions with ambient sounds, streaks, and productivity analytics.' },
  { icon: '🤝', title: 'Peer Support', desc: 'Anonymous safe rooms for exam stress, anxiety, and career challenges.' },
  { icon: '📊', title: 'Wellness Analytics', desc: 'Beautiful dashboards with mood heatmaps, radar charts, and AI insights.' },
];

const stats = [
  { value: '50K+', label: 'Souls Supported' },
  { value: '2M+', label: 'Journal Entries' },
  { value: '98%', label: 'Feel Better' },
  { value: '4.9★', label: 'User Rating' },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen animated-bg overflow-x-hidden">
      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">🌊</div>
            <span className="font-display font-bold text-xl gradient-text-purple">SoulSpace</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-glass text-sm px-4 py-2 rounded-xl">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm px-5 py-2 rounded-xl">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-6 text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8 text-sm text-indigo-300 border border-indigo-500/30">
            <RiRobot2Line size={16} />
            <span>AI-Powered Mental Wellness Platform</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight mb-6">
            <span className="text-white">Your Mind Deserves</span>
            <br />
            <span className="gradient-text-purple">SoulSpace</span>
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            The AI-powered companion for your mental wellness journey. Track moods, journal with AI, meditate, build habits, and connect with a supportive community.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="btn-primary text-lg px-8 py-4 rounded-2xl flex items-center gap-2 justify-center"
              id="hero-cta"
            >
              Start Your Journey <RiArrowRightLine size={20} />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="btn-glass text-lg px-8 py-4 rounded-2xl"
            >
              Sign In
            </button>
          </div>
        </motion.div>

        {/* Floating orbs */}
        <div className="absolute top-40 left-20 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute top-60 right-20 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-10 left-1/3 w-96 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* ── Stats ────────────────────────────────────────────────────────── */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card text-center p-6"
            >
              <div className="font-display text-3xl font-bold gradient-text-purple">{stat.value}</div>
              <div className="text-slate-400 text-sm mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display text-4xl font-bold text-center mb-4">
            <span className="gradient-text-purple">Everything</span> you need to thrive
          </h2>
          <p className="text-center text-slate-400 mb-12 text-lg">A complete ecosystem for mental wellness and peak performance</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 group"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform inline-block">{f.icon}</div>
                <h3 className="font-display font-bold text-lg text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="max-w-3xl mx-auto glass-card p-12 text-center"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(167,139,250,0.1) 100%)' }}
        >
          <RiHeartPulseLine size={48} className="text-indigo-400 mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold text-white mb-4">Your wellness journey starts today</h2>
          <p className="text-slate-400 mb-8">Join thousands finding peace, productivity, and purpose with SoulSpace AI.</p>
          <button
            onClick={() => navigate('/register')}
            className="btn-primary text-lg px-10 py-4 rounded-2xl"
            id="bottom-cta"
          >
            Create Free Account
          </button>
          <div className="flex items-center justify-center gap-6 mt-6 text-sm text-slate-500">
            <span className="flex items-center gap-1"><RiShieldCheckLine size={14} /> No credit card</span>
            <span className="flex items-center gap-1"><RiShieldCheckLine size={14} /> 100% private</span>
            <span className="flex items-center gap-1"><RiStarLine size={14} /> Free forever</span>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/10 text-center text-slate-500 text-sm">
        <p>© 2024 SoulSpace. Built with 💙 for mental wellness.</p>
        <p className="mt-2 text-xs">SoulSpace AI is not a substitute for professional mental health care.</p>
      </footer>
    </div>
  );
}
