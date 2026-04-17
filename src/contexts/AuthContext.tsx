import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { UserProfile } from '@/src/types';

interface AuthContextType {
  user: User | null | { uid: string; email: string; displayName: string };
  profile: UserProfile | null;
  loading: boolean;
  login: () => Promise<void>;
  manualLogin: (email: string, password: string) => Promise<void>;
  manualSignup: (fullname: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | { uid: string; email: string; displayName: string }>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    try {
      const res = await fetch(`/api/user/${uid}`);
      const data = await res.json();
      
      if (data) {
        const mappedProfile: UserProfile = {
          uid: data.uid,
          email: data.email,
          displayName: data.displayName,
          avatarMood: data.avatarMood,
          avatar: data.avatar,
          bio: data.bio,
          primaryFocus: data.primaryFocus,
          productivityScore: data.productivityScore,
          lastSessionDate: new Date().toISOString(),
          studyStreak: data.studyStreak,
          goals: {
            academic: data.academicProgress,
            skills: data.skillsProgress,
            sideHustles: data.hustleProgress
          },
          examDate: data.examDate,
          notifications: !!data.notifications,
          isPublic: !!data.isPublic
        };
        setProfile(mappedProfile);
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    }
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Sync user with SQL database
        try {
          await fetch('/api/user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName
            })
          });
          await fetchProfile(currentUser.uid);
        } catch (err) {
          console.error('Failed to sync profile:', err);
        }
        setLoading(false);
      } else {
        // Check if there's a manual user in local storage (simple persistence for demo)
        const savedUser = localStorage.getItem('nextpath_user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          await fetchProfile(parsedUser.uid);
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const manualLogin = async (email: string, password: string) => {
    const res = await fetch('/api/v1/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error('Failed to parse login response:', text);
      throw new Error(`[DEBUG-LOGIN] Server returned an invalid response: ${text.substring(0, 50)}`);
    }

    if (res.ok) {
      setUser(data);
      localStorage.setItem('nextpath_user', JSON.stringify(data));
      await fetchProfile(data.uid);
    } else {
      throw new Error(data.error || 'Login failed');
    }
  };

  const manualSignup = async (fullname: string, email: string, password: string) => {
    const res = await fetch('/api/v1/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullname, email, password })
    });
    
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error('Failed to parse signup response:', text);
      throw new Error(`[DEBUG-SIGNUP] Server returned an invalid response: ${text.substring(0, 50)}`);
    }

    if (res.ok) {
      setUser(data);
      localStorage.setItem('nextpath_user', JSON.stringify(data));
      await fetchProfile(data.uid);
    } else {
      throw new Error(data.error || 'Signup failed');
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
      localStorage.removeItem('nextpath_user');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, manualLogin, manualSignup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
