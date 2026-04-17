import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Mic2, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  Save, 
  Loader2, 
  Sparkles,
  Volume2,
  BookOpen,
  Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { generateTutorScript, generateTutorNote, textToSpeech } from '@/src/services/geminiService';
import { toast } from 'sonner';
import { useAuth } from '@/src/contexts/AuthContext';
import ReactMarkdown from 'react-markdown';

export function VoiceTutor() {
  const { user } = useAuth();
  const [step, setStep] = useState<'input' | 'teaching' | 'note'>('input');
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('tutor');
  const [language, setLanguage] = useState('English');
  const [isGenerating, setIsGenerating] = useState(false);
  const [script, setScript] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  const handleStartTeaching = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateTutorScript(topic, style, language);
      setScript(result.script);
      setTitle(result.title);
      
      const audioData = await textToSpeech(result.script);
      if (audioData) {
        const binaryString = atob(audioData);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
            sampleRate: 24000
          });
        }
        
        // Gemini TTS returns raw PCM 16-bit data
        // We need to convert it to Float32 for AudioBuffer
        const int16Data = new Int16Array(bytes.buffer);
        const float32Data = new Float32Array(int16Data.length);
        for (let i = 0; i < int16Data.length; i++) {
          float32Data[i] = int16Data[i] / 32768.0;
        }

        const buffer = audioContextRef.current.createBuffer(1, float32Data.length, 24000);
        buffer.getChannelData(0).set(float32Data);
        
        audioBufferRef.current = buffer;
        setStep('teaching');
        playAudio();
      }
    } catch (error) {
      console.error('Audio processing error:', error);
      toast.error('Failed to process AI voice. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const playAudio = () => {
    if (!audioContextRef.current || !audioBufferRef.current) return;
    
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
    }
    
    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBufferRef.current;
    source.connect(audioContextRef.current.destination);
    source.onended = () => setIsPlaying(false);
    source.start(0);
    sourceNodeRef.current = source;
    setIsPlaying(true);
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      setIsPlaying(false);
    }
  };

  const handleDone = async () => {
    stopAudio();
    setIsGenerating(true);
    try {
      const result = await generateTutorNote(topic, script);
      setNote(result);
      setStep('note');
    } catch (error) {
      toast.error('Failed to generate note');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveNote = async () => {
    if (!user || !note) return;
    setIsSaving(true);
    try {
      await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: Date.now().toString(),
          userId: user.uid,
          title: note.title,
          content: note.content,
          summary: note.summary,
          createdAt: new Date().toISOString()
        })
      });
      toast.success('Note saved successfully!');
    } catch (error) {
      toast.error('Failed to save note');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-10 max-w-4xl mx-auto">
      <header className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-black uppercase tracking-[0.2em]">
          <Mic2 className="w-3 h-3" />
          AI Voice Tutor
        </div>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">Interactive Learning</h1>
        <p className="text-slate-500 font-medium max-w-xl mx-auto text-sm md:text-base">
          Experience personalized teaching with AI voice. Master any topic in your preferred style and language.
        </p>
      </header>

      <AnimatePresence mode="wait">
        {step === 'input' && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-slate-900 border-slate-800 rounded-[32px] overflow-hidden shadow-2xl">
              <CardContent className="p-10 space-y-8">
                <div className="space-y-4">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">What do you want to learn?</label>
                  <Input 
                    placeholder="e.g. The Theory of Relativity, Photosynthesis, Stock Market Basics..." 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="bg-slate-950 border-slate-800 h-16 px-6 rounded-2xl font-bold text-lg focus:ring-purple-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Teaching Style</label>
                    <Select value={style} onValueChange={setStyle}>
                      <SelectTrigger className="bg-slate-950 border-slate-800 h-14 rounded-xl font-bold">
                        <SelectValue placeholder="Select Style" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-950 border-slate-800">
                        <SelectItem value="tutor">Professional Tutor</SelectItem>
                        <SelectItem value="friendly">Friendly & Casual</SelectItem>
                        <SelectItem value="examples">Real-World Examples</SelectItem>
                        <SelectItem value="storyteller">Storyteller</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Language</label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="bg-slate-950 border-slate-800 h-14 rounded-xl font-bold">
                        <SelectValue placeholder="Select Language" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-950 border-slate-800">
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Spanish">Spanish</SelectItem>
                        <SelectItem value="French">French</SelectItem>
                        <SelectItem value="German">German</SelectItem>
                        <SelectItem value="Hindi">Hindi</SelectItem>
                        <SelectItem value="Bangla">Bangla</SelectItem>
                        <SelectItem value="Chinese">Chinese</SelectItem>
                        <SelectItem value="Japanese">Japanese</SelectItem>
                        <SelectItem value="Korean">Korean</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button 
                  onClick={handleStartTeaching} 
                  disabled={isGenerating || !topic.trim()}
                  className="w-full bg-white hover:bg-slate-100 text-black min-h-[4rem] py-4 font-black text-xl rounded-2xl shadow-xl shadow-white/5 transition-all active:scale-[0.98] flex items-center justify-center gap-3 px-4 whitespace-normal text-center"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin shrink-0" />
                      <span>Preparing Lesson...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-6 h-6 shrink-0" />
                      <span>Start Learning Session</span>
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 'teaching' && (
          <motion.div
            key="teaching"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center space-y-10"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full animate-pulse" />
              <div className="relative w-48 h-48 bg-slate-900 border-4 border-slate-800 rounded-full flex items-center justify-center shadow-2xl">
                <Volume2 className={cn("w-20 h-20 transition-all", isPlaying ? "text-purple-400 scale-110" : "text-slate-700")} />
                {isPlaying && (
                  <div className="absolute -inset-4 border-2 border-purple-500/30 rounded-full animate-ping" />
                )}
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black text-white">{title}</h2>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">AI is teaching you now...</p>
              <p className="text-[10px] text-slate-600 italic">AI Tutor explanations are generated automatically. Please cross-reference with your textbooks.</p>
            </div>

            <div className="flex flex-wrap justify-center gap-4 w-full">
              <Button 
                variant="outline" 
                size="lg"
                onClick={isPlaying ? stopAudio : playAudio}
                className="bg-slate-950 border-slate-800 min-h-[4rem] py-4 px-4 rounded-2xl font-bold flex-1 min-w-[140px] flex items-center justify-center gap-3 whitespace-normal text-center"
              >
                {isPlaying ? <Pause className="w-6 h-6 shrink-0" /> : <Play className="w-6 h-6 shrink-0" />}
                <span>{isPlaying ? 'Pause' : 'Resume'}</span>
              </Button>

              <Button 
                variant="outline" 
                size="lg"
                onClick={playAudio}
                className="bg-slate-950 border-slate-800 min-h-[4rem] py-4 px-4 rounded-2xl font-bold flex-1 min-w-[140px] flex items-center justify-center gap-3 whitespace-normal text-center"
              >
                <RotateCcw className="w-6 h-6 shrink-0" />
                <span>Explain Again</span>
              </Button>

              <Button 
                onClick={handleDone}
                disabled={isGenerating}
                className="bg-white hover:bg-slate-100 text-black min-h-[4rem] py-4 px-6 rounded-2xl font-black shadow-xl shadow-white/5 flex-1 min-w-[180px] flex items-center justify-center gap-3 whitespace-normal text-center"
              >
                {isGenerating ? <Loader2 className="w-6 h-6 animate-spin shrink-0" /> : <CheckCircle2 className="w-6 h-6 shrink-0" />}
                <span>I Understand, Done</span>
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'note' && note && (
          <motion.div
            key="note"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <Card className="bg-slate-900 border-slate-800 rounded-[32px] overflow-hidden shadow-2xl">
              <CardHeader className="p-10 border-b border-slate-800/50 bg-white/5">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <Badge className="bg-purple-600 text-white font-black uppercase tracking-widest text-[10px] px-3">Lesson Summary</Badge>
                    <CardTitle className="text-4xl font-black text-white">{note.title}</CardTitle>
                  </div>
                  <Button 
                    onClick={handleSaveNote} 
                    disabled={isSaving}
                    className="bg-white hover:bg-slate-100 text-black h-14 px-8 rounded-xl font-black shadow-xl shadow-white/5"
                  >
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                    Save to Notes
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-10">
                <div className="prose prose-invert max-w-none">
                  <div className="bg-slate-950/50 p-6 rounded-2xl border border-slate-800 mb-8 italic text-slate-400">
                    {note.summary}
                  </div>
                  <div className="markdown-body">
                    <ReactMarkdown>{note.content}</ReactMarkdown>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <Button 
                variant="ghost" 
                onClick={() => setStep('input')}
                className="text-slate-500 hover:text-white font-bold"
              >
                Start New Session
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
