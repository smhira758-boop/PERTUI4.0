import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  ClipboardList, 
  Map, 
  Flame, 
  AlertTriangle,
  TrendingUp,
  Zap,
  Briefcase,
  Clock
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/src/contexts/AuthContext';

export function Dashboard() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState<any>({ notes: 0, quizzes: 0, roadmap: null, tasks: [], productivityScore: 0 });
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (user) {
      fetch(`/api/stats/${user.uid}`)
        .then(res => res.json())
        .then(data => {
          setStatsData(data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch stats:', err);
          setIsLoading(false);
        });
    }
  }, [user]);

  // Calculate roadmap progress
  const calculateRoadmapProgress = () => {
    if (!statsData.roadmap) return 0;
    // Calculate progress based on number of phases
    const phases = statsData.roadmap;
    if (!Array.isArray(phases)) return 0;
    // If roadmap exists, give at least 10% progress, then more based on notes/quizzes
    const baseProgress = 10;
    const activityBonus = Math.min(90, (statsData.notes * 5) + (statsData.quizzes * 10));
    return Math.min(100, baseProgress + activityBonus);
  };

  // Calculate daily progress from planner tasks
  const calculateDailyProgress = () => {
    if (!statsData.tasks || statsData.tasks.length === 0) return 0;
    const completed = statsData.tasks.filter((t: any) => t.completed).length;
    return Math.round((completed / statsData.tasks.length) * 100);
  };

  const roadmapProgress = calculateRoadmapProgress();
  const dailyProgress = calculateDailyProgress();
  
  // Use productivity score from API
  const productivityScore = statsData.productivityScore || 0;

  const stats = [
    { label: 'Notes Created', value: statsData.notes, icon: BookOpen, color: 'text-blue-400' },
    { label: 'Quizzes Completed', value: statsData.quizzes, icon: ClipboardList, color: 'text-green-400' },
    { label: 'Roadmap Progress', value: `${roadmapProgress}%`, icon: Map, color: 'text-purple-400' },
    { label: 'Study Streak', value: `${profile?.studyStreak || 0} Days`, icon: Flame, color: 'text-orange-400' },
  ];

  const lifeBalance = [
    { category: 'Academic (Studies)', value: profile?.goals.academic || 0, icon: TrendingUp, color: 'bg-blue-500' },
    { category: 'Skills (Learning)', value: profile?.goals.skills || 0, icon: Zap, color: 'bg-yellow-500' },
    { category: 'Side Hustles (Projects)', value: profile?.goals.sideHustles || 0, icon: Briefcase, color: 'bg-purple-500' },
  ];

  const lifeProgress = profile ? Math.round((profile.goals.academic + profile.goals.skills + profile.goals.sideHustles) / 3) : 0;

  // Calculate days until exam
  const getDaysUntilExam = () => {
    if (!profile?.examDate) return null;
    const exam = new Date(profile.examDate);
    const today = new Date();
    const diffTime = exam.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const examDays = getDaysUntilExam();
  
  // Calculate missed days
  const getMissedDays = () => {
    if (!profile?.lastSessionDate) return 0;
    const last = new Date(profile.lastSessionDate);
    const today = new Date();
    const diffTime = today.getTime() - last.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  const missedDays = getMissedDays();
  const showWarning = (missedDays >= 2 || (profile?.studyStreak || 0) === 0) && examDays !== null && examDays <= 14;

  const nextTask = statsData.tasks
    ?.filter((t: any) => !t.completed && t.time)
    ?.sort((a: any, b: any) => a.time.localeCompare(b.time))[0];

  const getProductivityMessage = (score: number) => {
    if (score >= 90) return "Exceptional! You're in the top 1% of students.";
    if (score >= 80) return "Great job! You're in the top 5% of students.";
    if (score >= 70) return "Good progress! You're performing better than 70% of peers.";
    if (score >= 50) return "Steady work. Keep pushing to reach the top tier.";
    return "Time to ramp up! Your coach is ready when you are.";
  };

  const getMoodInfo = (mood?: string) => {
    switch(mood) {
      case 'glowing': return { emoji: '🌟', label: 'Glowing' };
      case 'happy': return { emoji: '😊', label: 'Happy' };
      case 'tired': return { emoji: '😴', label: 'Tired' };
      case 'sad': return { emoji: '😢', label: 'Sad' };
      case 'cool': return { emoji: '😎', label: 'Cool' };
      case 'nerd': return { emoji: '🤓', label: 'Nerd' };
      default: return { emoji: '😊', label: 'Happy' };
    }
  };

  const moodInfo = getMoodInfo(profile?.avatarMood);
  const level = Math.floor((profile?.studyStreak || 0) / 5) + 1;

  return (
    <div className="space-y-10 pb-10">
      <header className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-none px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase">
              Level {level}
            </Badge>
            {profile?.primaryFocus && (
              <Badge variant="secondary" className="bg-purple-500/10 text-purple-400 border-none px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                {profile.primaryFocus}
              </Badge>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-none">
            Welcome, {profile?.displayName.split(' ')[0]}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <p className="text-slate-500 font-medium">Your progress is looking sharp today.</p>
            {nextTask && (
              <Badge variant="outline" className="bg-purple-500/5 text-purple-400 border-purple-500/20 animate-pulse">
                <Clock className="w-3 h-3 mr-1.5" />
                Next: {nextTask.text} at {nextTask.time}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex md:flex-col items-center md:items-end gap-3 w-full md:w-auto justify-between md:justify-start">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-14 h-14 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center shadow-xl transition-colors hover:border-purple-500/50"
          >
            <span className="text-2xl">{moodInfo.emoji}</span>
          </motion.div>
          <span className="text-[10px] font-bold text-slate-600 tracking-widest uppercase">{moodInfo.label} Mood</span>
        </div>
      </header>

      {showWarning && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-4"
        >
          <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
            <AlertTriangle className="text-red-500 w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-red-400">Coach Warning</h3>
            <p className="text-red-400/80 text-sm">
              {missedDays >= 1 ? `You've missed ${missedDays} days of study!` : "Your streak is at 0!"} You have an exam in {examDays} days, let's get to work!
            </p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="bg-slate-900 border-slate-800">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={cn("p-3 rounded-lg bg-slate-800", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-slate-900 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2">
              <TrendingUp className="text-purple-400 w-5 h-5" />
              Life Balance
            </CardTitle>
            {lifeProgress === 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs text-purple-400 hover:text-purple-300 p-0 h-auto"
                onClick={() => navigate('/settings')}
              >
                Set Goals →
              </Button>
            )}
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="relative w-16 h-16">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle className="text-slate-800 stroke-current" strokeWidth="10" fill="transparent" r="40" cx="50" cy="50" />
                    <circle className="text-blue-500 stroke-current" strokeWidth="10" strokeLinecap="round" fill="transparent" r="40" cx="50" cy="50" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - lifeProgress / 100)} />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">{lifeProgress}%</div>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 font-bold">LIFE</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="relative w-16 h-16">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle className="text-slate-800 stroke-current" strokeWidth="10" fill="transparent" r="40" cx="50" cy="50" />
                  <circle className="text-green-500 stroke-current" strokeWidth="10" strokeLinecap="round" fill="transparent" r="40" cx="50" cy="50" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - dailyProgress / 100)} />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">{dailyProgress}%</div>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 font-bold">DAILY</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {lifeBalance.map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <item.icon className="w-4 h-4 text-slate-400" />
                    {item.category}
                  </span>
                  <span className="font-bold">{item.value}%</span>
                </div>
                <Progress value={item.value} className="h-2 bg-slate-800" indicatorClassName={item.color} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-xl">Productivity Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                  className="text-slate-800 stroke-current"
                  strokeWidth="8"
                  fill="transparent"
                  r="40"
                  cx="50"
                  cy="50"
                />
                <circle
                  className="text-purple-500 stroke-current"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="transparent"
                  r="40"
                  cx="50"
                  cy="50"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 * (1 - productivityScore / 100)}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold">{productivityScore}</span>
              </div>
            </div>
            <p className="mt-4 text-slate-400 text-sm text-center">
              {getProductivityMessage(productivityScore)}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
