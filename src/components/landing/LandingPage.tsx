import React from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/src/components/Logo';
import { 
  ArrowRight, 
  Brain, 
  Target, 
  Compass, 
  Zap,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: "AI Study Coach",
      description: "A friendly but firm companion that keeps your focus sharp and your goals in sight."
    },
    {
      icon: Target,
      title: "Goal Tracking",
      description: "Balance your academics, side hustles, and personal skills with zero friction."
    },
    {
      icon: Compass,
      title: "Smart Roadmaps",
      description: "Turn your biggest ambitions into clear, actionable steps that you can actually finish."
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-purple-500/30 overflow-x-hidden">
      {/* Background Atmosphere & Grid */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-blue-600/10 blur-[120px] rounded-full" />
        
        {/* Decorative Doodle Path */}
        <svg className="absolute top-0 left-0 w-full h-full opacity-20" viewBox="0 0 1440 800" fill="none" xmlns="http://www.w3.org/2000/svg">
          <motion.path 
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 5, ease: "easeInOut" }}
            d="M-50 150C200 100 400 300 600 250C800 200 1000 400 1250 350C1500 300 1600 100 1600 100" 
            stroke="url(#doodle-gradient)" 
            strokeWidth="2" 
            strokeDasharray="8 8" 
          />
          <defs>
            <linearGradient id="doodle-gradient" x1="0" y1="0" x2="1440" y2="800" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A855F7" />
              <stop offset="1" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Nav */}
      <nav className="relative z-50 max-w-7xl mx-auto px-6 py-6 md:py-8 flex items-center justify-between">
        <Logo className="scale-90 md:scale-100 origin-left" showText={true} />
        <div className="flex items-center gap-4 md:gap-8">
          <button 
            onClick={() => navigate('/login')}
            className="hidden sm:block text-sm font-bold text-slate-500 hover:text-white transition-colors uppercase tracking-widest"
          >
            Sign In
          </button>
          <Button 
            onClick={() => navigate('/signup')}
            className="bg-white text-black hover:bg-slate-200 rounded-full px-5 md:px-8 h-10 md:h-12 text-xs md:text-sm font-black uppercase tracking-wider shadow-xl shadow-white/5 active:scale-95 transition-transform"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-32 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold tracking-widest uppercase">
                <Zap className="w-3 h-3" />
                Next-Gen Study OS
              </span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter leading-[0.85] text-white"
            >
              Master <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-white to-pink-400">
                Growth.
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-400 max-w-lg leading-relaxed font-medium"
            >
              PerTui is the AI-powered ecosystem designed for students who want more than just high grades. Balance life, side hustles, and growth.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4"
            >
              <Button 
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto bg-white text-black hover:bg-slate-200 h-14 px-8 rounded-2xl text-lg font-bold group"
              >
                Join the Beta
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 blur-[100px] rounded-full" />
            {/* Sophisticated Study Dashboard Preview */}
            <div className="relative bg-slate-900 border border-white/10 rounded-[2.5rem] p-1 shadow-2xl min-h-[400px] md:min-h-[550px] overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-10 bg-slate-950/80 backdrop-blur-md border-b border-white/5 flex items-center px-6 gap-2 z-10">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-white/10" />
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Academic Dashboard // v1.2</div>
              </div>
              
              <img 
                src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=2073&auto=format&fit=crop" 
                alt="Library aesthetic" 
                className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale group-hover:grayscale-0 transition-all duration-1000" 
                referrerPolicy="no-referrer"
              />
              
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-20">
                {/* Cute Academic Doodles */}
                <div className="relative mb-8">
                  <motion.div 
                    animate={{ y: [0, -8, 0], rotate: [0, -5, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 5 }}
                    className="absolute -top-14 -left-14 opacity-60"
                  >
                    <BookDoodle className="w-14 h-14 text-pink-400" />
                  </motion.div>
                  <motion.div 
                    animate={{ rotate: [0, 360] }}
                    transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                    className="absolute -top-16 -right-10 opacity-40 shrink-0"
                  >
                    <StarDoodle className="w-8 h-8 text-yellow-300" />
                  </motion.div>
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="absolute -bottom-10 -right-12 opacity-60"
                  >
                    <GraduationDoodle className="w-14 h-14 text-indigo-400" />
                  </motion.div>
                  <Logo className="scale-[2.4] md:scale-[3.2] drop-shadow-[0_0_50px_rgba(168,85,247,0.5)]" />
                </div>
                
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="bg-slate-950/80 backdrop-blur-2xl border border-white/10 px-8 py-3 rounded-2xl shadow-2xl"
                >
                  <p className="text-white font-black uppercase tracking-[0.3em] text-[10px] md:text-sm">
                    The OS for High Achievers
                  </p>
                </motion.div>
              </div>

              {/* Study Progress Card */}
              <div className="absolute bottom-6 left-6 right-6 p-6 bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-[2rem] shadow-2xl z-30 transform group-hover:-translate-y-2 transition-transform duration-500">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
                    <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Active Study Session</span>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-black text-indigo-400">92% FOCUS SCORE</div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">Today's Goal</span>
                      <span className="text-xs font-bold text-slate-200">Final Exam Revision</span>
                    </div>
                    <div className="text-right flex flex-col">
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">Next Up</span>
                      <span className="text-xs font-bold text-slate-400">AI Deep Dive</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '75%' }}
                      transition={{ duration: 1.5, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-500" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 py-32 px-6 max-w-7xl mx-auto border-t border-white/5">
        <div className="grid md:grid-cols-3 gap-12">
          {features.map((feature, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -5 }}
              className="p-8 rounded-[2rem] bg-slate-900/40 border border-white/5 hover:border-purple-500/20 transition-colors"
            >
              <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6">
                <feature.icon className="text-purple-400 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Little Rules Section */}
      <section className="relative z-10 py-24 px-6 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center mb-16">
          <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em] mb-4 block">The Conduct</span>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter">Community Rules</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Stay Focused", desc: "Use the OS for real academic growth, not distractions." },
            { title: "Zero Toxicity", desc: "Respect your peers. We're all here to win together." },
            { title: "Clean Data", desc: "Upload only safe, academic-related materials." },
            { title: "Level Up", desc: "Push your limits. Aim for 1% daily progress." }
          ].map((rule, i) => (
            <div key={i} className="p-8 rounded-[2rem] bg-slate-950/40 border border-white/5 flex flex-col items-center text-center group hover:bg-slate-900/60 transition-all duration-500">
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-[10px] font-black text-slate-500 group-hover:text-purple-400 transition-colors">
                0{i + 1}
              </div>
              <h4 className="text-sm font-black uppercase tracking-widest mb-2 text-slate-200">{rule.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{rule.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="relative z-10 py-24 px-6 md:py-32">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-slate-900 border border-white/5 rounded-[3rem] p-8 md:p-20 text-center space-y-8 md:space-y-12 overflow-hidden relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            
            <div className="relative z-10 space-y-4 md:space-y-6">
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white leading-none">
                Stop Studying. <br />
                Start <span className="text-purple-400">Winning.</span>
              </h2>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-6">
              <Button 
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto bg-white text-black hover:bg-slate-100 rounded-2xl px-8 md:px-12 py-5 md:py-8 h-auto text-base md:text-xl font-black uppercase tracking-wider shadow-2xl shadow-white/10 active:scale-95 transition-all"
              >
                Create Your Account
              </Button>
              <p className="text-[10px] md:text-xs font-bold text-slate-600 uppercase tracking-[0.2em]">
                No credit card required. Free for early adopters.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 px-6 border-t border-white/5 bg-slate-950/50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex flex-col items-center md:items-start gap-4">
            <Logo showText={true} className="opacity-50 grayscale hover:opacity-100 hover:grayscale-0 transition-all cursor-pointer" />
            <p className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">The OS for Students</p>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
            <a href="#" className="hover:text-purple-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-purple-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-purple-400 transition-colors">Rules</a>
            <a href="#" className="hover:text-purple-400 transition-colors">Support</a>
            <a href="#" className="hover:text-purple-400 transition-colors">Status</a>
          </div>
          <p className="text-[10px] font-bold text-slate-800 uppercase tracking-[0.3em]">© 2026 PERTUI OS</p>
        </div>
      </footer>
    </div>
  );
}

function StarDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z" />
    </svg>
  );
}

function SparkleDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v3m0 12v3M5.6 5.6l2.1 2.1m8.6 8.6l2.1 2.1M3 12h3m12 0h3M5.6 18.4l2.1-2.1m8.6-8.6l2.1-2.1" />
    </svg>
  );
}

function BookDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function GraduationDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}
