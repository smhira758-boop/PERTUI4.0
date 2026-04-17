import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  CheckCircle2, 
  Circle, 
  Lock, 
  ChevronRight,
  Map as MapIcon,
  Sparkles,
  Loader2,
  Target,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { generateRoadmap } from '@/src/services/geminiService';
import { toast } from 'sonner';
import { useAuth } from '@/src/contexts/AuthContext';

interface Phase {
  title: string;
  description: string;
  milestones: string[];
}

interface RoadmapData {
  goal: string;
  phases: Phase[];
}

export function Roadmap() {
  const { user } = useAuth();
  const [goal, setGoal] = useState('');
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [showForm, setShowForm] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetch(`/api/stats/${user.uid}`)
        .then(res => res.json())
        .then(data => {
          if (data.roadmap) {
            setRoadmap({ goal: '', phases: data.roadmap }); // Goal isn't stored in phases JSON but we can infer or update schema
            setShowForm(false);
          }
          setIsLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch roadmap:', err);
          setIsLoading(false);
        });
    }
  }, [user]);

  const handleGenerate = async () => {
    if (!goal.trim() || !description.trim() || !user) {
      toast.error('Please provide both a goal and a description');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateRoadmap(goal, description);
      
      // Save to backend
      await fetch('/api/roadmaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: Math.random().toString(36).substr(2, 9),
          userId: user.uid,
          goal,
          description,
          phases: result.phases
        })
      });

      setRoadmap(result);
      setShowForm(false);
      toast.success('Your personalized roadmap is ready!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate roadmap');
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="space-y-8 max-w-2xl mx-auto">
        <header className="text-center">
          <div className="w-16 h-16 bg-purple-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <MapIcon className="text-purple-400 w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">AI Roadmap Generator</h1>
          <p className="text-slate-400 mt-2">Tell us your goal, and we'll map out the path to mastery.</p>
        </header>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300">What is your main goal?</label>
              <Input 
                placeholder="e.g. Become a Full-Stack Developer, Learn Piano..." 
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="bg-slate-950 border-slate-800 h-12"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300">Tell us more about your background and what you want to achieve.</label>
              <Textarea 
                placeholder="e.g. I know some basic HTML but want to build real apps. I can spend 5 hours a week..." 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-slate-950 border-slate-800 min-h-[120px]"
              />
            </div>
            <Button 
              onClick={handleGenerate} 
              disabled={isGenerating}
              className="w-full bg-purple-600 hover:bg-purple-700 h-12 font-bold"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  AI is mapping your path...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate My Roadmap
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-purple-600">Active Path</Badge>
            <h1 className="text-3xl font-bold tracking-tight">{roadmap?.goal}</h1>
          </div>
          <p className="text-slate-400">Your personalized path to mastery, guided by AI.</p>
        </div>
        <Button variant="ghost" onClick={() => setShowForm(true)} className="text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4 mr-2" />
          New Path
        </Button>
      </header>

      <div className="relative">
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-800 z-0" />

        <div className="space-y-12 relative z-10">
          {roadmap?.phases.map((phase, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-6"
            >
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-lg border",
                i === 0 ? "bg-purple-600 text-white border-purple-500 shadow-purple-600/20" : "bg-slate-900 text-slate-600 border-slate-800"
              )}>
                {i === 0 ? <Sparkles className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
              </div>

              <Card className={cn(
                "flex-1 bg-slate-900 border-slate-800 transition-all",
                i === 0 && "border-purple-500/50 shadow-lg shadow-purple-500/5"
              )}>
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center justify-between">
                    {phase.title}
                    {i === 0 && <Badge variant="secondary" className="bg-purple-500/10 text-purple-400 border-none">Current Phase</Badge>}
                  </CardTitle>
                  <p className="text-slate-400 text-sm">{phase.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {phase.milestones.map((milestone, j) => (
                      <div key={j} className="flex items-center gap-3 p-3 bg-slate-950 rounded-lg border border-slate-800/50">
                        <Circle className="w-4 h-4 text-slate-700" />
                        <span className="text-sm text-slate-300">{milestone}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
