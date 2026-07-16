import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RiCameraLine, RiEyeLine, RiEyeOffLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const EMOTION_LABELS = {
  happy: { emoji: '😊', color: '#4ade80', advice: 'You look great! Keep up the positive energy.' },
  sad: { emoji: '😢', color: '#60a5fa', advice: 'It's okay to feel sad. Consider a mood journal entry.' },
  angry: { emoji: '😠', color: '#f87171', advice: 'Take a deep breath. Try the 4-7-8 breathing exercise.' },
  fearful: { emoji: '😰', color: '#f472b6', advice: 'You're safe. Try the grounding exercise in Emergency Mode.' },
  disgusted: { emoji: '🤢', color: '#fb923c', advice: 'Take a short break and some fresh air.' },
  surprised: { emoji: '😮', color: '#fbbf24', advice: 'Something unexpected! Take a moment to process.' },
  neutral: { emoji: '😐', color: '#94a3b8', advice: 'Feeling neutral — a good time to check in with yourself.' },
};

export default function FaceDetection() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [permission, setPermission] = useState('idle'); // idle | granted | denied | detecting
  const [detectedEmotion, setDetectedEmotion] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const intervalRef = useRef(null);

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      videoRef.current.srcObject = stream;
      videoRef.current.play();
      setPermission('granted');
      toast.success('Camera connected!');
    } catch (err) {
      setPermission('denied');
      toast.error('Camera permission denied');
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    stream?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setPermission('idle');
    setIsDetecting(false);
    setDetectedEmotion(null);
    clearInterval(intervalRef.current);
  };

  // Simulate emotion detection (in production, use face-api.js)
  const startDetection = () => {
    setIsDetecting(true);
    const emotions = Object.keys(EMOTION_LABELS);
    intervalRef.current = setInterval(() => {
      // In production: use face-api.js detectAllFaces().withFaceExpressions()
      const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
      setDetectedEmotion(randomEmotion);
    }, 3000);
  };

  const stopDetection = () => {
    setIsDetecting(false);
    clearInterval(intervalRef.current);
    setDetectedEmotion(null);
  };

  useEffect(() => () => { stopCamera(); }, []);

  const emotion = detectedEmotion ? EMOTION_LABELS[detectedEmotion] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Face Emotion Detection 📷</h1>
        <p className="text-slate-400 text-sm mt-1">AI-powered emotion recognition via webcam</p>
      </div>

      {/* Privacy notice */}
      <div className="glass-card p-4 border border-yellow-500/20" style={{ background: 'rgba(251,191,36,0.05)' }}>
        <p className="text-sm text-yellow-300 font-medium mb-1">🔒 Privacy First</p>
        <p className="text-xs text-slate-400">All emotion detection happens locally in your browser. No video data is ever sent to any server. You can stop anytime.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Camera Feed */}
        <div className="glass-card p-6 flex flex-col items-center">
          <div className="relative w-full aspect-video bg-black/30 rounded-2xl overflow-hidden mb-4 flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline
              style={{ display: permission === 'granted' ? 'block' : 'none' }} />
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ display: 'none' }} />

            {permission !== 'granted' && (
              <div className="text-center">
                <RiCameraLine size={48} className="text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">
                  {permission === 'denied' ? 'Camera access denied' : 'Camera not started'}
                </p>
              </div>
            )}

            {/* Emotion overlay */}
            {isDetecting && detectedEmotion && (
              <motion.div key={detectedEmotion} initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute top-3 right-3 glass rounded-xl px-3 py-2 text-center"
                style={{ borderColor: `${EMOTION_LABELS[detectedEmotion].color}50` }}>
                <div className="text-3xl">{EMOTION_LABELS[detectedEmotion].emoji}</div>
                <div className="text-xs font-medium capitalize" style={{ color: EMOTION_LABELS[detectedEmotion].color }}>{detectedEmotion}</div>
              </motion.div>
            )}

            {/* Scanning animation */}
            {isDetecting && (
              <div className="absolute inset-0 pointer-events-none">
                <motion.div
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  className="absolute left-0 right-0 h-0.5 opacity-60"
                  style={{ background: 'linear-gradient(90deg, transparent, #818cf8, transparent)' }}
                />
              </div>
            )}
          </div>

          <div className="flex gap-3">
            {permission !== 'granted' ? (
              <button onClick={requestCamera} className="btn-primary flex items-center gap-2 px-6 py-3">
                <RiCameraLine size={18} /> Enable Camera
              </button>
            ) : (
              <>
                <button onClick={isDetecting ? stopDetection : startDetection}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${isDetecting ? 'bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30' : 'btn-primary'}`}>
                  {isDetecting ? <><RiEyeOffLine size={18} /> Stop Detecting</> : <><RiEyeLine size={18} /> Start Detection</>}
                </button>
                <button onClick={stopCamera} className="btn-glass px-4 py-3">Stop Camera</button>
              </>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-4">
          {emotion ? (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6"
              style={{ borderColor: `${emotion.color}30`, background: `${emotion.color}08` }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="text-6xl">{emotion.emoji}</div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white capitalize">{detectedEmotion}</h2>
                  <p className="text-sm text-slate-400">Detected emotion</p>
                </div>
              </div>
              <div className="glass rounded-xl p-4">
                <p className="text-sm text-slate-300 leading-relaxed">💡 <span className="font-medium">Insight:</span> {emotion.advice}</p>
              </div>
            </motion.div>
          ) : (
            <div className="glass-card p-6 text-center">
              <div className="text-5xl mb-3">🤖</div>
              <p className="text-white font-semibold mb-1">Waiting for detection...</p>
              <p className="text-slate-400 text-sm">Enable your camera and start detection to see your emotional state</p>
            </div>
          )}

          {/* Emotion guide */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white mb-3">Detectable Emotions</h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(EMOTION_LABELS).map(([key, val]) => (
                <div key={key} className={`flex items-center gap-2 p-2 rounded-xl transition-all ${detectedEmotion === key ? 'bg-white/10' : ''}`}>
                  <span className="text-xl">{val.emoji}</span>
                  <span className="text-sm capitalize" style={{ color: detectedEmotion === key ? val.color : '#94a3b8' }}>{key}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-4 text-xs text-slate-500">
            <p>⚡ <strong className="text-slate-400">Production Note:</strong> This uses simulated detection. Integrate <code>face-api.js</code> with TensorFlow.js models for real emotion detection. Models run 100% client-side.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
