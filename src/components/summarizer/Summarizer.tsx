import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Sparkles, 
  FileText, 
  ListChecks, 
  Map, 
  Loader2,
  Copy,
  Check,
  Upload,
  FileUp,
  Save,
  Youtube,
  Video,
  BrainCircuit,
  CheckCircle2
} from 'lucide-react';
import { summarizeText, summarizeVideo, processStudyMaterial } from '@/src/services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/src/contexts/AuthContext';
import ReactMarkdown from 'react-markdown';

interface SummaryResult {
  title?: string;
  summary: string;
  keyTakeaways?: string[];
  roadmap: string[];
  masterNote?: string;
  coreConcepts?: { term: string; definition: string }[];
  learningLoop?: {
    flashcards: { question: string; answer: string }[];
    quiz: { question: string; options: string[]; correctAnswer: string }[];
  };
}

export function Summarizer() {
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mode, setMode] = useState<'text' | 'video'>('text');
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSaveAsNote = async () => {
    if (!result || !user) return;
    setIsSaving(true);
    try {
      const noteId = Math.random().toString(36).substr(2, 9);
      const newNote = {
        id: noteId,
        userId: user.uid,
        title: result.title || (mode === 'video' ? `Video Summary: ${videoUrl.slice(0, 20)}...` : `Summary: ${input.slice(0, 30)}...`),
        content: result.masterNote || (mode === 'video' ? `Video URL: ${videoUrl}\n\nSummary: ${result.summary}` : input),
        summary: result.summary,
        createdAt: new Date().toISOString(),
      };

      // 1. Save Note
      const noteRes = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNote),
      });

      if (!noteRes.ok) throw new Error('Failed to save note');

      // 2. Save Learning Loop if exists
      if (result.learningLoop) {
        // Save Flashcards
        const flashcards = result.learningLoop.flashcards.map(f => ({
          id: Math.random().toString(36).substr(2, 9),
          noteId,
          userId: user.uid,
          question: f.question,
          answer: f.answer
        }));

        await fetch('/api/flashcards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ flashcards }),
        });

        // Save Quiz
        const quizId = Math.random().toString(36).substr(2, 9);
        await fetch('/api/quizzes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: quizId,
            noteId,
            userId: user.uid,
            questions: result.learningLoop.quiz,
            score: 0
          }),
        });
      }

      toast.success('Study materials saved to your Smart Notes!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to save study materials');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }

    setIsExtracting(true);
    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const response = await fetch('/api/extract-pdf', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('PDF extraction failed');
      }

      const data = await response.json();
      if (data.text) {
        setInput(data.text);
        setMode('text');
        toast.success('Text extracted from PDF!');
      } else {
        throw new Error('No text found in PDF');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to extract text from PDF. The file might be too large or encrypted.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSummarize = async () => {
    if (mode === 'text' && !input.trim()) {
      toast.error('Please paste some text to summarize');
      return;
    }
    if (mode === 'video' && !videoUrl.trim()) {
      toast.error('Please enter a video URL');
      return;
    }

    setIsGenerating(true);
    try {
      const data = mode === 'text' 
        ? await processStudyMaterial(input)
        : await summarizeVideo(videoUrl);
      setResult(data);
      toast.success(mode === 'text' ? 'Study material processed!' : 'Summary generated!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to process content');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Summarizer</h1>
          <p className="text-slate-400 mt-1">Paste long articles, notes, or video links for instant clarity.</p>
          <div className="flex gap-4 mt-2">
            <p className="text-[10px] text-slate-500 italic">Note: AI-generated content should be verified for accuracy.</p>
            <p className="text-[10px] text-slate-500 italic">Tip: Use text-based PDFs for best results.</p>
          </div>
        </div>
        <div className="flex flex-wrap bg-slate-900 p-1 rounded-xl border border-slate-800 self-start">
          <button 
            onClick={() => setMode('text')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
              mode === 'text' ? "bg-purple-600 text-white shadow-lg" : "text-slate-400 hover:text-white"
            )}
          >
            <FileText className="w-4 h-4" />
            Text/PDF
          </button>
          <button 
            onClick={() => setMode('video')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
              mode === 'video' ? "bg-purple-600 text-white shadow-lg" : "text-slate-400 hover:text-white"
            )}
          >
            <Video className="w-4 h-4" />
            Video URL
          </button>
        </div>
      </header>

      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-6 space-y-4">
          {mode === 'text' ? (
            <>
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-300">Input Text or Upload PDF</label>
                <div className="relative">
                  <input 
                    type="file" 
                    accept=".pdf" 
                    onChange={handleFileUpload}
                    className="hidden" 
                    id="pdf-upload"
                    disabled={isExtracting}
                  />
                  <label 
                    htmlFor="pdf-upload" 
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors",
                      isExtracting ? "bg-slate-800 text-slate-500" : "bg-blue-600/10 text-blue-400 hover:bg-blue-600/20"
                    )}
                  >
                    {isExtracting ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <FileUp className="w-3 h-3" />
                    )}
                    {isExtracting ? 'Extracting...' : 'Upload PDF'}
                  </label>
                </div>
              </div>
              <Textarea 
                placeholder="Paste your long text here or upload a PDF..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[200px] bg-slate-950 border-slate-800 focus:ring-purple-500 text-slate-200"
              />
            </>
          ) : (
            <div className="space-y-4">
              <label className="text-sm font-medium text-slate-300">Video Link (YouTube, etc.)</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                  <Youtube className="w-5 h-5" />
                </div>
                <Input 
                  placeholder="https://www.youtube.com/watch?v=..." 
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="bg-slate-950 border-slate-800 h-14 pl-12 text-slate-200"
                />
              </div>
              <p className="text-xs text-slate-500 italic">
                Note: AI will analyze the video content and provide key insights.
              </p>
            </div>
          )}
          <Button 
            onClick={handleSummarize} 
            disabled={isGenerating || (mode === 'text' ? !input.trim() : !videoUrl.trim())}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white min-h-[3.5rem] py-3 text-lg font-bold flex items-center justify-center gap-3 px-4 whitespace-normal text-center"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>AI is analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 shrink-0" />
                <span>Summarize & Extract Insights</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-end">
              <Button 
                variant="outline" 
                onClick={handleSaveAsNote}
                disabled={isSaving}
                className="bg-purple-500/10 text-purple-400 border-purple-500/20 hover:bg-purple-500/20"
              >
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save as Note
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Summary Card */}
              <Card className="md:col-span-2 bg-slate-900 border-slate-800 overflow-hidden">
                <CardHeader className="border-b border-slate-800 bg-slate-900/50 flex flex-row items-center justify-between py-3">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 text-purple-400">
                    <FileText className="w-4 h-4" />
                    {result.masterNote ? 'MASTER STUDY NOTE' : 'EXECUTIVE SUMMARY'}
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-slate-500 hover:text-white"
                    onClick={() => copyToClipboard(result.masterNote || result.summary)}
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </CardHeader>
                <CardContent className="p-6">
                  {result.masterNote ? (
                    <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                      <ReactMarkdown>{result.masterNote}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-slate-200 leading-relaxed italic">
                      "{result.summary}"
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Roadmap & Concepts Card */}
              <div className="space-y-6">
                <Card className="bg-slate-900 border-slate-800 overflow-hidden">
                  <CardHeader className="border-b border-slate-800 bg-slate-900/50 py-3">
                    <CardTitle className="text-sm font-bold flex items-center gap-2 text-blue-400">
                      <Map className="w-4 h-4" />
                      ACTION PLAN
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3">
                    {result.roadmap.map((step, i) => (
                      <div key={i} className="flex gap-3 items-start">
                        <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <p className="text-xs text-slate-300">{step}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {result.coreConcepts && (
                  <Card className="bg-slate-900 border-slate-800 overflow-hidden">
                    <CardHeader className="border-b border-slate-800 bg-slate-900/50 py-3">
                      <CardTitle className="text-sm font-bold flex items-center gap-2 text-yellow-400">
                        <Sparkles className="w-4 h-4" />
                        CORE CONCEPTS
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                      {result.coreConcepts.map((concept, i) => (
                        <div key={i} className="space-y-1">
                          <p className="text-xs font-black text-white uppercase tracking-wider">{concept.term}</p>
                          <p className="text-[10px] text-slate-500 leading-relaxed">{concept.definition}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Key Takeaways or Learning Loop */}
            {result.keyTakeaways ? (
              <Card className="bg-slate-900 border-slate-800 overflow-hidden">
                <CardHeader className="border-b border-slate-800 bg-slate-900/50 py-3">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 text-green-400">
                    <ListChecks className="w-4 h-4" />
                    KEY TAKEAWAYS
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.keyTakeaways.map((point, i) => (
                      <div key={i} className="flex gap-3 items-start p-3 bg-slate-950 rounded-lg border border-slate-800">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                        <p className="text-sm text-slate-300">{point}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : result.learningLoop && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader className="py-3 border-b border-slate-800">
                    <CardTitle className="text-sm font-bold text-orange-400 flex items-center gap-2">
                      <BrainCircuit className="w-4 h-4" />
                      FLASHCARDS GENERATED
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3">
                    {result.learningLoop.flashcards.map((fc, i) => (
                      <div key={i} className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                        <p className="text-xs font-bold text-slate-500 mb-1">Q: {fc.question}</p>
                        <p className="text-xs text-slate-300">A: {fc.answer}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader className="py-3 border-b border-slate-800">
                    <CardTitle className="text-sm font-bold text-green-400 flex items-center gap-2">
                      <ListChecks className="w-4 h-4" />
                      QUIZ READY
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 flex flex-col items-center justify-center h-full min-h-[150px] text-center">
                    <CheckCircle2 className="w-12 h-12 text-green-500 mb-4" />
                    <p className="text-sm font-bold text-white">5 Mastery Questions Created</p>
                    <p className="text-xs text-slate-500 mt-1">Save this note to start the quiz!</p>
                  </CardContent>
                </Card>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
