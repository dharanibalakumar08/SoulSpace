import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore, useThemeStore } from './store/index';

// Layout
import DashboardLayout from './components/layout/DashboardLayout';

// Auth Pages
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// App Pages
import Dashboard from './pages/Dashboard';
import MoodTracker from './pages/MoodTracker';
import Journal from './pages/Journal';
import Meditation from './pages/Meditation';
import HabitTracker from './pages/HabitTracker';
import FocusTimer from './pages/FocusTimer';
import Chatbot from './pages/Chatbot';
import Community from './pages/Community';
import PeerSupport from './pages/PeerSupport';
import Analytics from './pages/Analytics';
import EmergencyCalm from './pages/EmergencyCalm';
import Profile from './pages/Profile';
import FaceDetection from './pages/FaceDetection';

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default function App() {
  const { theme } = useThemeStore();
  const { isAuthenticated, fetchMe } = useAuthStore();

  // Apply theme to document
  useEffect(() => {
    document.documentElement.className = `theme-${theme}`;
  }, [theme]);

  // Restore session on mount
  useEffect(() => {
    if (isAuthenticated) fetchMe();
  }, []);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected App Routes */}
      <Route path="/app" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="mood" element={<MoodTracker />} />
        <Route path="journal" element={<Journal />} />
        <Route path="meditation" element={<Meditation />} />
        <Route path="habits" element={<HabitTracker />} />
        <Route path="focus" element={<FocusTimer />} />
        <Route path="chatbot" element={<Chatbot />} />
        <Route path="community" element={<Community />} />
        <Route path="peer-support" element={<PeerSupport />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="face-detect" element={<FaceDetection />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Emergency (standalone) */}
      <Route path="/emergency" element={
        <ProtectedRoute><EmergencyCalm /></ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
