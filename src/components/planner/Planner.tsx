import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Plus, 
  Calendar as CalendarIcon,
  Trash2,
  Sparkles,
  Loader2,
  Zap,
  RefreshCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { generateDailyPlan } from '@/src/services/geminiService';
import { toast } from 'sonner';
import { useAuth } from '@/src/contexts/AuthContext';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  time?: string;
  category: 'academic' | 'skill' | 'hustle' | 'ai';
  keyword?: string;
}

export function Planner() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [newCategory, setNewCategory] = useState<Task['category']>('academic');
  const [newTime, setNewTime] = useState('');
  const [aiIntent, setAiIntent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Background notification checker
  useEffect(() => {
    if (!user || tasks.length === 0) return;

    const notifiedTasks = new Set<string>();

    const checkTasks = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      tasks.forEach(task => {
        if (task.time === currentTime && !task.completed && !notifiedTasks.has(task.id)) {
          notifiedTasks.add(task.id);
          
          // Send notification to backend
          fetch('/api/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user.uid,
              title: `Time for ${task.category}!`,
              message: `Coach PerTui: It's ${task.time}. Time to work on: ${task.text}`,
              type: 'info'
            })
          }).catch(err => console.error('Failed to send notification:', err));
          
          toast.info(`Time for ${task.category}: ${task.text}`, {
            description: `Coach PerTui: It's ${task.time}. Let's get it done!`,
            duration: 10000,
          });
        }
      });
    };

    const interval = setInterval(checkTasks, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [user, tasks]);

  useEffect(() => {
    if (user) {
      fetch(`/api/planner/${user.uid}`)
        .then(res => res.json())
        .then(data => {
          setTasks(data.map((t: any) => ({
            ...t,
            completed: !!t.completed
          })));
          setIsLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch tasks:', err);
          setIsLoading(false);
        });
    }
  }, [user]);

  const addTask = async () => {
    if (!newTask.trim() || !user) return;
    const id = Date.now().toString();
    const task: Task = {
      id,
      text: newTask,
      completed: false,
      category: newCategory,
      time: newTime || undefined
    };

    try {
      await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          userId: user.uid,
          text: newTask,
          completed: false,
          type: 'manual',
          category: newCategory,
          time: newTime || null
        })
      });
      setTasks([...tasks, task]);
      setNewTask('');
      setNewTime('');
    } catch (error) {
      toast.error('Failed to save task');
    }
  };

  const handleGeneratePlan = async () => {
    if (!aiIntent.trim() || !user) {
      toast.error('Please tell the AI what you want to do today');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateDailyPlan(aiIntent);
      const aiTasks: Task[] = [];
      
      for (const t of result.tasks) {
        const id = 'ai-' + t.id + '-' + Date.now();
        const task: Task = {
          id,
          text: t.text,
          completed: false,
          category: t.category as any,
          time: t.time,
          keyword: t.keyword
        };
        
        await fetch('/api/planner', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id,
            userId: user.uid,
            text: t.text,
            completed: false,
            type: 'ai',
            category: t.category,
            time: t.time
          })
        });
        aiTasks.push(task);
      }

      setTasks(prev => [...prev, ...aiTasks]);
      setAiIntent('');
      toast.success(result.message || 'AI has generated your daily plan!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate AI plan');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    try {
      await fetch(`/api/planner/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed })
      });
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await fetch(`/api/planner/${id}`, { method: 'DELETE' });
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">Daily Planner</h1>
          <p className="text-slate-500 font-medium mt-1">Organize your day, conquer your goals.</p>
        </div>
        <div className="md:text-right space-y-2 w-full md:w-auto">
          <Badge variant="outline" className="bg-white/5 text-slate-300 border-slate-800 px-4 py-1.5 font-bold rounded-xl">
            <CalendarIcon className="w-4 h-4 mr-2 text-purple-400" />
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Badge>
          <div className="flex items-center justify-end gap-2 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
            <RefreshCcw className="w-3 h-3" />
            Resets in {Math.max(0, Math.floor((24 * 60 * 60 * 1000 - (Date.now() - parseInt(localStorage.getItem('last_reset_time') || '0'))) / (60 * 60 * 1000)))}h
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <Card className="bg-slate-900 border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <CardContent className="p-4 space-y-4">
              <div className="flex gap-2">
                <Input 
                  placeholder="What's on your mind?" 
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTask()}
                  className="bg-slate-950 border-none h-14 px-6 rounded-xl font-medium focus:ring-0 flex-1"
                />
                <Button onClick={addTask} className="bg-white hover:bg-slate-100 text-black h-14 w-14 rounded-xl transition-all active:scale-90 shrink-0">
                  <Plus className="w-6 h-6" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="flex bg-slate-950 rounded-xl p-1 border border-slate-800">
                  {(['academic', 'skill', 'hustle'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setNewCategory(cat)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all",
                        newCategory === cat ? "bg-slate-800 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <AnimatePresence>
              {tasks.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500">No tasks for today yet. Use the AI Coach to get started!</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <Card className={cn(
                      "bg-slate-900 border-slate-800 transition-all group",
                      task.completed && "opacity-60"
                    )}>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => toggleTask(task.id)}
                            className="text-purple-500 hover:text-purple-400 transition-colors"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="w-6 h-6" />
                            ) : (
                              <Circle className="w-6 h-6" />
                            )}
                          </button>
                          <div>
                            <p className={cn(
                              "font-medium transition-all",
                              task.completed && "line-through text-slate-500"
                            )}>
                              {task.text}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              {task.time && (
                                <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                                  <Clock className="w-3 h-3" />
                                  {task.time}
                                </span>
                              )}
                              {task.keyword && (
                                <Badge variant="outline" className="text-[10px] bg-purple-500/5 text-purple-400 border-purple-500/20">
                                  {task.keyword}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant="secondary" className={cn(
                            "text-[10px] uppercase tracking-wider px-2 py-0",
                            task.category === 'academic' && "bg-blue-500/10 text-blue-400",
                            task.category === 'skill' && "bg-yellow-500/10 text-yellow-400",
                            task.category === 'hustle' && "bg-purple-500/10 text-purple-400",
                            task.category === 'ai' && "bg-green-500/10 text-green-400"
                          )}>
                            {task.category}
                          </Badge>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => deleteTask(task.id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="bg-slate-900 border-slate-800 overflow-hidden rounded-[32px] shadow-2xl">
            <CardHeader className="bg-purple-600/5 border-b border-slate-800/50 p-6">
              <CardTitle className="text-xs font-black flex items-center gap-2 uppercase tracking-[0.2em] text-purple-400">
                <Sparkles className="w-4 h-4" />
                AI Daily Coach
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <p className="text-sm text-slate-500 font-medium leading-relaxed">Share your vision for today, and I'll craft a personalized roadmap for you.</p>
              <Textarea 
                placeholder="What's on your mind today?" 
                value={aiIntent}
                onChange={(e) => setAiIntent(e.target.value)}
                className="bg-slate-950 border-slate-800 min-h-[120px] text-sm p-4 rounded-xl focus:ring-purple-500/20 resize-none transition-all"
              />
              <Button 
                onClick={handleGeneratePlan} 
                disabled={isGenerating}
                className="w-full bg-white hover:bg-slate-100 text-black h-14 font-black text-lg rounded-xl shadow-xl shadow-white/5 transition-all active:scale-[0.98]"
              >
                {isGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6 mr-3" />}
                Generate Plan
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Daily Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Tasks Completed</span>
                <span className="font-bold">{completedCount} / {tasks.length}</span>
              </div>
              <Progress value={progress} className="h-2 bg-slate-800" indicatorClassName="bg-purple-500" />
              <p className="text-[10px] text-slate-500 text-center italic">
                "Small wins lead to big victories. Keep going!"
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
