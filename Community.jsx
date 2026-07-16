import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiHeartLine, RiFlag2Line } from 'react-icons/ri';

const CATEGORIES = ['all', 'general', 'exam_stress', 'anxiety', 'productivity', 'career', 'positivity'];
const POST_TYPES = ['post', 'quote', 'achievement', 'gratitude', 'encouragement'];
const REACTIONS = [{ key: 'heart', emoji: '❤️', label: 'Love' }, { key: 'hug', emoji: '🤗', label: 'Hug' }, { key: 'strength', emoji: '💪', label: 'Strength' }, { key: 'peace', emoji: '🕊️', label: 'Peace' }];

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ content: '', type: 'post', category: 'general', tags: [] });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadPosts(); }, [category]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/community?category=${category}&limit=20`);
      setPosts(data.posts);
    } catch {} finally { setLoading(false); }
  };

  const submitPost = async () => {
    if (!form.content.trim()) { toast.error('Write something first'); return; }
    setSubmitting(true);
    try {
      await api.post('/community', form);
      toast.success('Shared anonymously 🌸');
      setShowAdd(false);
      setForm({ content: '', type: 'post', category: 'general', tags: [] });
      loadPosts();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to post'); }
    setSubmitting(false);
  };

  const react = async (postId, reaction) => {
    try {
      const { data } = await api.post(`/community/${postId}/react`, { reaction });
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, reactions: data.reactions } : p));
    } catch {}
  };

  const typeColors = { post: '#818cf8', quote: '#fbbf24', achievement: '#4ade80', gratitude: '#f472b6', encouragement: '#38bdf8' };
  const typeEmojis = { post: '💭', quote: '💬', achievement: '🏆', gratitude: '🙏', encouragement: '🌟' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Community 🌸</h1>
          <p className="text-slate-400 text-sm mt-1">Anonymous safe space — share, support, connect</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 px-4 py-2">
          <RiAddLine size={18} /> Share Something
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`px-4 py-1.5 rounded-full text-sm capitalize font-medium transition-all ${category === c ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40' : 'glass text-slate-400 hover:text-white'}`}>
            {c.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Posts */}
      {loading ? (
        <div className="space-y-4">{Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <div className="text-5xl mb-4">🌸</div>
          <p>No posts yet. Be the first to share!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, i) => (
            <motion.div key={post._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl glass flex items-center justify-center text-xl flex-shrink-0">{post.anonymousAvatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-white text-sm">{post.anonymousName}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ color: typeColors[post.type], background: `${typeColors[post.type]}15` }}>
                      {typeEmojis[post.type]} {post.type}
                    </span>
                    {post.isPinned && <span className="text-xs text-yellow-400">📌 Pinned</span>}
                  </div>
                  <span className="text-xs text-slate-500">{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
                <button onClick={() => api.post(`/community/${post._id}/flag`).then(() => toast.success('Reported'))} className="text-slate-600 hover:text-red-400 transition-colors p-1">
                  <RiFlag2Line size={14} />
                </button>
              </div>
              <p className="text-slate-200 leading-relaxed mb-4">{post.content}</p>
              <div className="flex items-center gap-3 flex-wrap">
                {REACTIONS.map(r => (
                  <button key={r.key} onClick={() => react(post._id, r.key)}
                    className="flex items-center gap-1.5 glass px-3 py-1.5 rounded-full text-sm hover:bg-white/10 transition-all">
                    <span>{r.emoji}</span>
                    <span className="text-slate-300 font-medium">{post.reactions?.[r.key] || 0}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Post Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
              className="glass-card p-6 w-full max-w-md">
              <h2 className="font-display font-bold text-xl text-white mb-2">Share Anonymously 🌸</h2>
              <p className="text-slate-400 text-xs mb-4">Your identity is completely hidden. Be kind and supportive.</p>
              <div className="space-y-3">
                <div className="flex gap-2 flex-wrap">
                  {POST_TYPES.map(t => (
                    <button key={t} onClick={() => setForm({ ...form, type: t })}
                      className={`px-3 py-1 rounded-full text-xs capitalize transition-all ${form.type === t ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40' : 'glass text-slate-400'}`}>
                      {typeEmojis[t]} {t}
                    </button>
                  ))}
                </div>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input-glass">
                  {CATEGORIES.slice(1).map(c => <option key={c} value={c} className="bg-gray-900">{c.replace('_', ' ')}</option>)}
                </select>
                <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={4}
                  className="input-glass resize-none" placeholder="What would you like to share? A quote, achievement, or just how you're feeling..." />
                <div className="flex gap-2">
                  <button onClick={submitPost} disabled={submitting || !form.content.trim()} className="btn-primary flex-1 py-2">
                    {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Share Anonymously'}
                  </button>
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
