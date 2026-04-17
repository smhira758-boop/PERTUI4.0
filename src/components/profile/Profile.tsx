import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Mail, 
  Calendar, 
  Trophy,
  Camera,
  Save,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '@/src/contexts/AuthContext';
import { cn } from '@/lib/utils';

export function Profile() {
  const { user, profile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [bio, setBio] = useState('');
  const [primaryFocus, setPrimaryFocus] = useState('');
  const [avatarMood, setAvatarMood] = useState('happy');
  const [academicProgress, setAcademicProgress] = useState(0);
  const [skillsProgress, setSkillsProgress] = useState(0);
  const [hustleProgress, setHustleProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [dynamicProductivity, setDynamicProductivity] = useState(0);
  
  useEffect(() => {
    if (user) {
      fetch(`/api/stats/${user.uid}`)
        .then(res => res.json())
        .then(data => {
          setDynamicProductivity(data.productivityScore || 0);
        })
        .catch(err => console.error('Failed to fetch dynamic stats:', err));
    }
  }, [user]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setExamDate(profile.examDate || '');
      setBio(profile.bio || '');
      setPrimaryFocus(profile.primaryFocus || '');
      setAvatarMood(profile.avatarMood || 'happy');
      setAcademicProgress(profile.goals.academic || 0);
      setSkillsProgress(profile.goals.skills || 0);
      setHustleProgress(profile.goals.sideHustles || 0);
    }
  }, [profile]);

  const moods = [
    { id: 'happy', label: 'Happy', emoji: '😊', color: 'from-green-500 to-emerald-500' },
    { id: 'glowing', label: 'Glowing', emoji: '🌟', color: 'from-purple-500 to-blue-500' },
    { id: 'tired', label: 'Tired', emoji: '😴', color: 'from-yellow-500 to-orange-500' },
    { id: 'sad', label: 'Sad', emoji: '😢', color: 'from-red-500 to-pink-500' },
    { id: 'cool', label: 'Cool', emoji: '😎', color: 'from-blue-400 to-cyan-500' },
    { id: 'nerd', label: 'Nerd', emoji: '🤓', color: 'from-indigo-500 to-purple-600' },
  ];

  const currentMood = moods.find(m => m.id === avatarMood) || moods[0];

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/user/${user.uid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: displayName,
          examDate: examDate,
          bio: bio,
          primaryFocus: primaryFocus,
          avatarMood: avatarMood,
          academicProgress: academicProgress,
          skillsProgress: skillsProgress,
          hustleProgress: hustleProgress
        })
      });

      if (response.ok) {
        toast.success('Profile updated successfully!');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (!profile) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">Your Profile</h1>
        <p className="text-slate-500 font-medium mt-1">Manage your identity and track your growth.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="bg-slate-900 border-slate-800 lg:col-span-1">
          <CardContent className="pt-8 flex flex-col items-center">
            <div className="relative group">
              {profile.avatar ? (
                <img 
                  src={profile.avatar} 
                  alt="Avatar" 
                  className="w-32 h-32 rounded-full border-4 border-slate-800 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className={cn(
                    "w-32 h-32 rounded-full bg-gradient-to-br flex items-center justify-center text-5xl shadow-2xl transition-all duration-500",
                    currentMood.color
                  )}
                >
                  {currentMood.emoji}
                </motion.div>
              )}
            </div>
            
            <h2 className="mt-6 text-2xl font-bold">{profile.displayName || 'User'}</h2>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="bg-purple-500/10 text-purple-400 border-none">
                {currentMood.label} Mood
              </Badge>
              <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-none">
                Level {Math.floor(profile.studyStreak / 5) + 1}
              </Badge>
            </div>

            <div className="w-full mt-4 px-4">
              <div className="flex justify-between text-[10px] text-slate-500 mb-1 font-bold">
                <span>XP PROGRESS</span>
                <span>{(profile.studyStreak % 5) * 20}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-1000" 
                  style={{ width: `${(profile.studyStreak % 5) * 20}%` }}
                />
              </div>
            </div>

            <div className="w-full mt-6 grid grid-cols-3 gap-2">
              {moods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setAvatarMood(m.id)}
                  className={cn(
                    "p-2 rounded-lg border transition-all",
                    avatarMood === m.id 
                      ? "bg-slate-800 border-purple-500 scale-110" 
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  )}
                >
                  <span className="text-xl">{m.emoji}</span>
                </button>
              ))}
            </div>

            <div className="w-full mt-8 space-y-4">
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div className="flex items-center gap-3">
                  <Trophy className="text-yellow-500 w-5 h-5" />
                  <span className="text-sm font-medium">Study Streak</span>
                </div>
                <span className="font-bold">{profile.studyStreak} Days</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div className="flex items-center gap-3">
                  <TrendingUp className="text-green-500 w-5 h-5" />
                  <span className="text-sm font-medium">Productivity</span>
                </div>
                <span className="font-bold">{dynamicProductivity}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800 lg:col-span-2">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <Input 
                    id="name" 
                    value={displayName} 
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="pl-10 bg-slate-950 border-slate-800" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <Input 
                    id="email" 
                    value={profile.email} 
                    disabled 
                    className="pl-10 bg-slate-950 border-slate-800 opacity-50" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="exam">Next Big Exam</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <Input 
                    id="exam" 
                    type="date" 
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="pl-10 bg-slate-950 border-slate-800" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="focus">Primary Focus</Label>
                <div className="relative">
                  <Trophy className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <Input 
                    id="focus" 
                    placeholder="Area of expertise"
                    value={primaryFocus}
                    onChange={(e) => setPrimaryFocus(e.target.value)}
                    className="pl-10 bg-slate-950 border-slate-800 focus:border-purple-500/50 transition-colors" 
                  />
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="bio">About Me</Label>
                <textarea 
                  id="bio" 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your vision..."
                  className="w-full min-h-[100px] p-4 rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 transition-all resize-none text-sm leading-relaxed"
                />
              </div>
            </div>

            <div className="pt-8 border-t border-slate-800 space-y-8">
              <div>
                <h3 className="text-lg font-black tracking-tight">Life Balance</h3>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-1">Define your priorities</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-blue-400">Academic</Label>
                    <span className="text-xs font-black text-white">{academicProgress}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={academicProgress}
                    onChange={(e) => setAcademicProgress(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-blue-500 transition-all hover:accent-blue-400"
                  />
                </div>
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-yellow-400">Skills</Label>
                    <span className="text-xs font-black text-white">{skillsProgress}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={skillsProgress}
                    onChange={(e) => setSkillsProgress(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-yellow-500 transition-all hover:accent-yellow-400"
                  />
                </div>
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-purple-400">Side Hustles</Label>
                    <span className="text-xs font-black text-white">{hustleProgress}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={hustleProgress}
                    onChange={(e) => setHustleProgress(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-purple-500 transition-all hover:accent-purple-400"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <Button onClick={handleSave} disabled={isSaving} className="bg-purple-600 hover:bg-purple-700">
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
