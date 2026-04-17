/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './components/dashboard/Dashboard';
import { SmartNotes } from './components/notes/SmartNotes';
import { Flashcards } from './components/flashcards/Flashcards';
import { Quizzes } from './components/quizzes/Quizzes';
import { CoachChat } from './components/coach/CoachChat';
import { Profile } from './components/profile/Profile';
import { Planner } from './components/planner/Planner';
import { Roadmap } from './components/roadmap/Roadmap';
import { Summarizer } from './components/summarizer/Summarizer';
import { VoiceTutor } from './components/tutor/VoiceTutor';
import { Settings } from './components/settings/Settings';
import { Auth } from './components/auth/Auth';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from '@/components/ui/error-boundary';

import { LandingPage } from './components/landing/LandingPage';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        {!user ? (
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Auth initialMode="login" />} />
            <Route path="/signup" element={<Auth initialMode="signup" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/notes" element={<SmartNotes />} />
              <Route path="/summarizer" element={<Summarizer />} />
              <Route path="/flashcards" element={<Flashcards />} />
              <Route path="/quizzes" element={<Quizzes />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/tutor" element={<VoiceTutor />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/coach" element={<CoachChat />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        )}
        <Toaster position="top-center" />
      </Router>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}



