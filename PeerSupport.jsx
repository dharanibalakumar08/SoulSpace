import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/index';
import { RiSendPlaneLine, RiGroupLine, RiCircleFill } from 'react-icons/ri';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const ROOM_EMOJIS = { 'exam-stress': '📚', 'anxiety': '💙', 'productivity': '⚡', 'career': '🌟', 'general': '🌸' };

export default function PeerSupport() {
  const [socket, setSocket] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [onlineCount, setOnlineCount] = useState(0);
  const [typingUsers, setTypingUsers] = useState([]);
  const [connected, setConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const { user } = useAuthStore();

  useEffect(() => {
    const s = io(SOCKET_URL, { auth: { userId: user?._id } });
    setSocket(s);
    s.on('connect', () => { setConnected(true); s.emit('get_rooms'); });
    s.on('disconnect', () => setConnected(false));
    s.on('rooms_list', setRooms);
    s.on('message_history', setMessages);
    s.on('new_message', msg => setMessages(prev => [...prev, msg]));
    s.on('typing_update', setTypingUsers);
    s.on('room_info', info => setOnlineCount(info.onlineCount));
    s.on('user_joined', info => setOnlineCount(info.onlineCount));
    s.on('user_left', info => setOnlineCount(info.onlineCount));
    return () => s.disconnect();
  }, [user?._id]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const joinRoom = (roomId) => {
    setActiveRoom(rooms.find(r => r.id === roomId));
    setMessages([]);
    socket?.emit('join_room', { roomId, userId: user?._id });
  };

  const sendMessage = () => {
    if (!input.trim() || !socket) return;
    socket.emit('send_message', { content: input.trim() });
    socket.emit('typing_stop');
    setInput('');
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    socket?.emit('typing_start');
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => socket?.emit('typing_stop'), 2000);
  };

  return (
    <div className="h-full flex flex-col gap-4" style={{ maxHeight: 'calc(100vh - 120px)' }}>
      <div>
        <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <RiGroupLine className="text-indigo-400" /> Peer Support Rooms
        </h1>
        <p className="text-slate-400 text-sm mt-1">Connect anonymously with others who understand</p>
      </div>

      {!activeRoom ? (
        /* Room Selector */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room, i) => (
            <motion.button key={room.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              onClick={() => joinRoom(room.id)}
              className="glass-card p-6 text-left hover:border-indigo-500/40 transition-all group">
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{ROOM_EMOJIS[room.id] || room.emoji}</div>
              <h3 className="font-semibold text-white mb-1">{room.name}</h3>
              <p className="text-slate-400 text-sm mb-3">{room.description}</p>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <RiCircleFill size={8} className="text-green-400" />
                <span>{room.onlineCount} online</span>
              </div>
            </motion.button>
          ))}
          {rooms.length === 0 && !connected && (
            <div className="col-span-3 text-center py-16">
              <div className="w-8 h-8 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400">Connecting to peer support rooms...</p>
            </div>
          )}
        </div>
      ) : (
        /* Chat Room */
        <div className="flex-1 flex flex-col glass-card overflow-hidden min-h-0">
          {/* Room header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveRoom(null)} className="text-slate-400 hover:text-white transition-colors text-lg">←</button>
              <span className="text-2xl">{ROOM_EMOJIS[activeRoom.id]}</span>
              <div>
                <h2 className="font-semibold text-white">{activeRoom.name}</h2>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <RiCircleFill size={8} className="text-green-400" />
                  <span>{onlineCount} online</span>
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-500 glass px-3 py-1 rounded-full">Anonymous</div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
            <div className="text-center">
              <span className="text-xs glass px-3 py-1 rounded-full text-slate-500">You joined anonymously. Be kind 🌸</span>
            </div>
            {messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2">
                <div className="text-xl flex-shrink-0">{msg.anonymousAvatar}</div>
                <div className="flex flex-col gap-0.5 max-w-[80%]">
                  <span className="text-xs text-slate-500">{msg.anonymousName}</span>
                  <div className="glass rounded-2xl rounded-tl-sm px-3 py-2 text-sm text-slate-200">{msg.content}</div>
                  <span className="text-xs text-slate-600">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </motion.div>
            ))}

            {/* Typing indicator */}
            {typingUsers.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span>{typingUsers.slice(0, 2).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 p-4 border-t border-white/10 flex-shrink-0">
            <input id="peer-input" value={input} onChange={handleTyping}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Type a message... be kind 💙"
              className="input-glass flex-1 text-sm" />
            <button id="peer-send" onClick={sendMessage} disabled={!input.trim()}
              className="btn-primary w-10 h-10 flex items-center justify-center p-0 flex-shrink-0">
              <RiSendPlaneLine size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
