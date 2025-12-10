import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import SocialCallback from './pages/SocialCallback';
import MusicHomePage from '../music_front/pages/Music_HomePage';
import { PlayerProvider } from '../music_front/context/PlayerContext';
import PlayerBar from '../music_front/components/PlayerBar';
import TrackDetailPage from '../music_front/pages/TrackDetailPage';
import VideoPage from '../video_front/VideoPage';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Public Route Component (redirect if already logged in)
const PublicRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <Router>
      <PlayerProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Dashboard />} />
            <Route path="/music" element={<MusicHomePage />} />
            <Route path="/music/*" element={<MusicHomePage />} />
            <Route path="/tracks/:id" element={<TrackDetailPage />} />
            <Route path="/video" element={<VideoPage />} />
            <Route path="/video/*" element={<VideoPage />} />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            {/* Social Login Callback */}
            <Route path="/social-callback" element={<SocialCallback />} />

            {/* Protected Routes (예시) */}
            {/* <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            /> */}

            {/* 404 Not Found */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <PlayerBar />
        </AuthProvider>
      </PlayerProvider>
    </Router>
  );
}

export default App;
