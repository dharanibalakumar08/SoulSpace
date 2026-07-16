import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { RiSendPlaneLine, RiRobot2Line, RiUserLine, RiRefreshLine } from 'react-icons/ri';
import { useAuthStore } from '../store/index';

const INITIAL_MESSAGE = {
  role: 'assistant',
  content: "Hello! 💙 I'm SoulSpace AI, your personal wellness companion. I'm here to support you with emotional wellbeing, journaling, meditation, and productivity. How are you feeling today?",
  timestamp: new Date(),
};

const QUICK_PROMPTS = [
  "I'm feeling anxious today",
  "Help me journal",
  "I need motivation",
  "Guide me through breathing",
  "I can't focus today",
  "I'm feeling overwhelmed",
];

export default function Chatbot() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuthStore();

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = [...messages.slice(-10), userMsg].map(m => ({ role: m.role, content: m.content }));
      const { data } = await api.post('/chatbot/chat', {
        messages: history,
        context: { userName: user?.name, theme: 'wellness support' },
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply, disclaimer: data.disclaimer, timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm here for you 💙 Sometimes I have trouble connecting, but you can always try a breathing exercise or write in your journal while I reconnect.",
        timestamp: new Date(),
      }]);
    }
    setLoading(false);
  };

  const clearChat = () => setMessages([INITIAL_MESSAGE]);

  const formatTime = (date) => new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="h-full flex flex-col" style={{ maxHeight: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <RiRobot2Line className="text-indigo-400" /> AI Wellness Assistant
          </h1>
          <p className="text-slate-400 text-sm mt-1">Your empathetic AI companion — always here to listen</p>
        </div>
        <button onClick={clearChat} className="btn-glass flex items-center gap-2 text-sm px-3 py-2">
          <RiRefreshLine size={16} /> New Chat
        </button>
      </div>

      {/* Disclaimer */}
      <div className="glass rounded-xl px-4 py-2 mb-4 flex-shrink-0 border border-yellow-500/20" style={{ background: 'rgba(251,191,36,0.05)' }}>
        <p className="text-xs text-yellow-400/80">⚠️ SoulSpace AI is not a medical professional. For serious concerns, please seek professional help.</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 min-h-0">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 text-sm">🤖</div>
              )}
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-500/30 border border-indigo-500/40 text-white rounded-br-md'
                    : 'glass text-slate-200 rounded-bl-md'
                }`}>
                  {msg.content}
                </div>
                <span className="text-xs text-slate-500 px-1">{formatTime(msg.timestamp)}</span>
              </div>
              {msg.role === 'user' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center flex-shrink-0 text-sm font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 justify-start">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm">🤖</div>
            <div className="glass rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 2 && (
        <div className="flex flex-wrap gap-2 py-3 flex-shrink-0">
          {QUICK_PROMPTS.map(p => (
            <button key={p} onClick={() => sendMessage(p)}
              className="glass rounded-full px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-all">
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3 pt-3 flex-shrink-0 border-t border-white/10">
        <input
          id="chatbot-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Share what's on your mind..."
          className="input-glass flex-1"
          disabled={loading}
        />
        <button
          id="chatbot-send"
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="btn-primary w-11 h-11 flex items-center justify-center p-0 flex-shrink-0"
        >
          <RiSendPlaneLine size={18} />
        </button>
      </div>
    </div>
  );
}
