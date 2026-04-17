import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  BrainCircuit, 
  ClipboardList, 
  Map, 
  Calendar, 
  FileText,
  Mic2,
  MessageSquare, 
  Settings,
  User,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: FileText, label: 'AI Summarizer', path: '/summarizer' },
  { icon: BookOpen, label: 'Smart Notes', path: '/notes' },
  { icon: BrainCircuit, label: 'Flashcards', path: '/flashcards' },
  { icon: ClipboardList, label: 'Quizzes', path: '/quizzes' },
  { icon: Mic2, label: 'AI Voice Tutor', path: '/tutor' },
  { icon: Map, label: 'Roadmap', path: '/roadmap' },
  { icon: Calendar, label: 'Life Planner', path: '/planner' },
  { icon: MessageSquare, label: 'AI Coach', path: '/coach' },
  { icon: Settings, label: 'Settings', path: '/settings' },
  { icon: User, label: 'Profile', path: '/profile' },
];

import { NotificationCenter } from '../notifications/NotificationCenter';

import { useAuth } from '@/src/contexts/AuthContext';
import { Logo } from '../Logo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { profile, logout } = useAuth();
  const { pathname } = useLocation();

  // Close sidebar on route change (mobile)
  React.useEffect(() => {
    onClose();
  }, [pathname]);

  const moods = [
    { id: 'happy', emoji: '😊' },
    { id: 'glowing', emoji: '🌟' },
    { id: 'tired', emoji: '😴' },
    { id: 'sad', emoji: '😢' },
    { id: 'cool', emoji: '😎' },
    { id: 'nerd', emoji: '🤓' },
  ];

  const currentMood = moods.find(m => m.id === profile?.avatarMood) || moods[0];

  return (
    <div className={cn(
      "fixed lg:static inset-y-0 left-0 w-64 bg-slate-950 border-r border-slate-900 flex flex-col p-6 z-50 transition-transform duration-300 lg:translate-x-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="flex items-center justify-between mb-8 group px-2">
        <Logo className="scale-110 origin-left" />
        <NotificationCenter />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent hover:scrollbar-thumb-slate-700 transition-colors">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group relative",
              isActive 
                ? "bg-slate-100 text-black shadow-lg shadow-white/5" 
                : "text-slate-500 hover:bg-slate-900/50 hover:text-slate-200"
            )}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div 
                    layoutId="active-nav"
                    className="absolute inset-0 bg-white rounded-xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-black" : "text-slate-600")} />
                <span className="font-bold text-sm tracking-tight">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6 space-y-3">
        {profile && (
          <div className="flex items-center gap-3 px-4 py-4 bg-slate-900/40 rounded-2xl border border-slate-800/30 backdrop-blur-md hover:border-slate-700/50 transition-colors group">
            <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center text-2xl shadow-inner group-hover:scale-105 transition-transform">
              {currentMood.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black text-white truncate tracking-tight">{profile.displayName}</p>
              <p className="text-[10px] font-bold text-slate-500 truncate uppercase tracking-widest">
                {profile.primaryFocus || 'Focus Not Set'}
              </p>
            </div>
          </div>
        )}
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-500 hover:text-red-400 hover:bg-red-400/5 rounded-xl px-4 py-5 h-auto"
          onClick={logout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-bold text-sm">Logout</span>
        </Button>
      </div>
    </div>
  );
}
