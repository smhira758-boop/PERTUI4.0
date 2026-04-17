import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Settings as SettingsIcon, 
  Save, 
  Target, 
  Calendar,
  Shield,
  Bell,
  User,
  Loader2,
  Camera,
  Eye,
  EyeOff,
  Lock
} from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function Settings() {
  const { profile, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'goals' | 'profile' | 'notifications' | 'privacy'>('goals');
  
  // Goals State
  const [academic, setAcademic] = useState(profile?.goals.academic || 50);
  const [skills, setSkills] = useState(profile?.goals.skills || 50);
  const [hustle, setHustle] = useState(profile?.goals.sideHustles || 50);
  const [examDate, setExamDate] = useState(profile?.examDate || '');
  
  // Profile State
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [pfp, setPfp] = useState(profile?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix');
  
  // Notifications State
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);
  
  // Privacy State
  const [isPublic, setIsPublic] = useState(false);
  const [showProgress, setShowProgress] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/user/${user.uid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: displayName,
          avatar: pfp,
          academicProgress: academic,
          skillsProgress: skills,
          hustleProgress: hustle,
          examDate,
          notifications,
          isPublic
        })
      });

      if (response.ok) {
        toast.success('Settings updated successfully!');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  const changePfp = () => {
    const seeds = ['Felix', 'Aneka', 'Max', 'Luna', 'Oliver', 'Maya'];
    const randomSeed = seeds[Math.floor(Math.random() * seeds.length)];
    setPfp(`https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`);
    toast.info('Profile picture updated! Save to keep changes.');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-slate-400" />
          Settings
        </h1>
        <p className="text-slate-500 font-medium mt-1">Configure your goals, deadlines, and AI coach behavior.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4">
          <nav className="space-y-1">
            <Button 
              variant="ghost" 
              onClick={() => setActiveTab('goals')}
              className={cn("w-full justify-start", activeTab === 'goals' ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white")}
            >
              <Target className="w-4 h-4 mr-2" />
              Life Balance Goals
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setActiveTab('profile')}
              className={cn("w-full justify-start", activeTab === 'profile' ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white")}
            >
              <User className="w-4 h-4 mr-2" />
              Profile Details
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setActiveTab('notifications')}
              className={cn("w-full justify-start", activeTab === 'notifications' ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white")}
            >
              <Bell className="w-4 h-4 mr-2" />
              Notifications
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setActiveTab('privacy')}
              className={cn("w-full justify-start", activeTab === 'privacy' ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white")}
            >
              <Shield className="w-4 h-4 mr-2" />
              Privacy & Security
            </Button>
          </nav>
        </div>

        <div className="md:col-span-2 space-y-6">
          {activeTab === 'goals' && (
            <div className="space-y-6">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="text-purple-400 w-5 h-5" />
                    Productivity Targets
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Academic Progress (%)</Label>
                        <span className="text-purple-400 font-bold">{academic}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="100" value={academic}
                        onChange={(e) => setAcademic(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Skills Learning (%)</Label>
                        <span className="text-blue-400 font-bold">{skills}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="100" value={skills}
                        onChange={(e) => setSkills(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Side Hustle Progress (%)</Label>
                        <span className="text-green-400 font-bold">{hustle}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="100" value={hustle}
                        onChange={(e) => setHustle(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-green-500"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="text-orange-400 w-5 h-5" />
                    Deadlines & Exams
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Next Major Exam Date</Label>
                    <Input 
                      type="date" value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="bg-slate-950 border-slate-800 text-white"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'profile' && (
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="text-purple-400 w-5 h-5" />
                  Profile Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="relative group">
                    <img src={pfp} alt="Avatar" className="w-24 h-24 rounded-full border-4 border-slate-800" referrerPolicy="no-referrer" />
                    <button 
                      onClick={changePfp}
                      className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Camera className="w-6 h-6 text-white" />
                    </button>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                      <Label>Display Name</Label>
                      <Input 
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="bg-slate-950 border-slate-800"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Bio / Motto</Label>
                      <Input 
                        placeholder="e.g. Learning something new every day"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="bg-slate-950 border-slate-800"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="text-purple-400 w-5 h-5" />
                  Notification Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Push Notifications</Label>
                    <p className="text-sm text-slate-400">Receive alerts from your AI Coach.</p>
                  </div>
                  <Switch checked={notifications} onCheckedChange={setNotifications} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Email Summaries</Label>
                    <p className="text-sm text-slate-400">Weekly progress reports via email.</p>
                  </div>
                  <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
                </div>
                <div className="pt-4 border-t border-slate-800">
                  <Button 
                    variant="outline" 
                    className="w-full border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                    onClick={async () => {
                      if (!user) return;
                      await fetch('/api/notifications', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          id: Math.random().toString(36).substr(2, 9),
                          userId: user.uid,
                          title: 'AI Coach Alert 🚀',
                          message: 'Hey! You are doing great. Keep up the momentum with your React study roadmap!',
                          type: 'success'
                        })
                      });
                      toast.success('Test notification sent! Check the bell icon in the sidebar.');
                    }}
                  >
                    <Bell className="w-4 h-4 mr-2" />
                    Send Test Notification
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'privacy' && (
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="text-purple-400 w-5 h-5" />
                  Privacy & Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Public Profile</Label>
                    <p className="text-sm text-slate-400">Allow others to see your progress.</p>
                  </div>
                  <Switch checked={isPublic} onCheckedChange={setIsPublic} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Show Productivity Score</Label>
                    <p className="text-sm text-slate-400">Display your score on your profile.</p>
                  </div>
                  <Switch checked={showProgress} onCheckedChange={setShowProgress} />
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end">
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8"
            >
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save All Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
