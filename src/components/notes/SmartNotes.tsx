import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Sparkles, 
  BrainCircuit, 
  ClipboardList,
  Loader2,
  Trash2,
  Save,
  Wand2,
  CheckCircle2,
  Eye,
  Edit3,
  ExternalLink
} from 'lucide-react';
import { generateLearningLoop, generateFullNote } from '@/src/services/geminiService';
import { Note } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '@/src/contexts/AuthContext';
import ReactMarkdown from 'react-markdown';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useNavigate } from 'react-router-dom';

export function SmartNotes() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('manual');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  useEffect(() => {
    if (user) {
      fetch(`/api/notes/${user.uid}`)
        .then(res => res.json())
        .then(data => setNotes(data))
        .catch(err => console.error('Failed to fetch notes:', err));
    }
  }, [user]);

  const handleGenerateAINote = async () => {
    if (!aiTopic.trim()) {
      toast.error('Please enter a topic for the AI to write about');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateFullNote(aiTopic);
      setTitle(result.title);
      setContent(result.content);
      setActiveTab('manual');
      toast.success('AI has drafted a note for you! Review it below.');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate AI note');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveNote = async () => {
    if (!title || !content || !user) {
      toast.error('Please fill in both title and content');
      return;
    }

    setIsSaving(true);
    try {
      // 1. Generate Learning Loop (Flashcards & Quiz)
      console.log('Generating AI learning materials...');
      let aiSuggestions;
      try {
        aiSuggestions = await generateLearningLoop(content);
      } catch (aiError) {
        console.error('AI Generation failed:', aiError);
        toast.error('Note content saved, but AI failed to generate learning materials.');
        // Fallback or handle partial success
        aiSuggestions = { summary: '', flashcards: [], quiz: [] };
      }
      
      const noteId = Math.random().toString(36).substr(2, 9);
      const newNote: Note = {
        id: noteId,
        userId: user.uid,
        title,
        content,
        summary: aiSuggestions?.summary || '',
        metadata: [],
        createdAt: new Date().toISOString(),
        flashcardIds: [],
      };

      // 2. Save Note to SQL
      console.log('Saving note...');
      const noteResponse = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNote),
      });

      if (noteResponse.ok) {
        // 3. Save Flashcards (if any generated)
        if (aiSuggestions?.flashcards?.length > 0) {
          console.log(`Saving ${aiSuggestions.flashcards.length} flashcards...`);
          const flashcards = aiSuggestions.flashcards.map((f: any) => ({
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
        }

        // 4. Save Quiz (if any generated)
        if (aiSuggestions?.quiz?.length > 0) {
          console.log(`Saving quiz with ${aiSuggestions.quiz.length} questions...`);
          const quizId = Math.random().toString(36).substr(2, 9);
          await fetch('/api/quizzes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: quizId,
              noteId,
              userId: user.uid,
              questions: aiSuggestions.quiz,
              score: 0
            }),
          });
        }

        setNotes([newNote, ...notes]);
        setTitle('');
        setContent('');
        setAiTopic('');
        
        if (!aiSuggestions?.flashcards?.length && !aiSuggestions?.quiz?.length) {
            toast.success('Note saved! (AI materials couldn\'t be generated for this content)');
        } else {
            toast.success('Note and study materials updated! 🚀');
        }
      } else {
        throw new Error('Note server error');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast.error('System glitch: Failed to save properly. Check your connection.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setNotes(notes.filter(n => n.id !== id));
        toast.success('Note and associated materials deleted');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete note');
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Smart Notes</h1>
        <p className="text-slate-400 mt-1">Capture your thoughts, let AI handle the learning.</p>
        <p className="text-[10px] text-slate-500 italic mt-2">Note: AI-generated content should be verified for accuracy.</p>
      </header>

      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="flex flex-wrap h-auto w-full bg-slate-950 mb-6 p-1">
              <TabsTrigger value="manual" className="flex-1 data-[state=active]:bg-purple-600 py-3">
                <Plus className="w-4 h-4 mr-2" />
                Manual Entry
              </TabsTrigger>
              <TabsTrigger value="ai" className="flex-1 data-[state=active]:bg-purple-600 py-3">
                <Wand2 className="w-4 h-4 mr-2" />
                AI Generator
              </TabsTrigger>
            </TabsList>

            <TabsContent value="manual" className="space-y-6 mt-0">
              <Input 
                placeholder="Title" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-slate-950 border-slate-800 focus:ring-purple-500 h-12 px-4 rounded-xl font-bold"
              />

              <Textarea 
                placeholder="Compose your thoughts..." 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[300px] bg-slate-950 border-slate-800 focus:ring-purple-500 font-mono text-sm p-6 rounded-xl resize-none"
              />

              <Button 
                onClick={handleSaveNote} 
                disabled={isSaving || !title || !content}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white min-h-[3.5rem] py-3 font-black text-lg rounded-xl shadow-lg shadow-purple-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 px-4 whitespace-normal text-center"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin shrink-0" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-6 h-6 shrink-0" />
                    <span>Save & Generate Learning Loop</span>
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="ai" className="space-y-6 mt-0">
              <div className="space-y-4">
                <Input 
                  placeholder="What would you like to learn about?" 
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="bg-slate-950 border-slate-800 focus:ring-purple-500 h-14 text-lg font-medium px-6 rounded-xl"
                />
                <Button 
                  onClick={handleGenerateAINote} 
                  disabled={isGenerating || !aiTopic.trim()}
                  className="w-full bg-white hover:bg-slate-100 text-black min-h-[3.5rem] py-3 font-black text-lg rounded-xl shadow-xl shadow-white/5 transition-all active:scale-[0.98] flex items-center justify-center gap-3 px-4 whitespace-normal text-center"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin shrink-0" />
                      <span>Drafting your study guide...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-6 h-6 shrink-0" />
                      <span>Generate Study Note</span>
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence>
          {notes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className="bg-slate-900 border-slate-800 hover:border-purple-500/50 transition-colors group">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg font-bold">{note.title}</CardTitle>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-slate-500 hover:text-red-400"
                    onClick={() => handleDeleteNote(note.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  {note.summary && (
                    <div className="mb-4 p-3 bg-purple-500/5 border border-purple-500/10 rounded-lg">
                      <p className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        AI Summary
                      </p>
                      <p className="text-slate-300 text-sm italic">
                        "{note.summary}"
                      </p>
                    </div>
                  )}
                  <div className="text-slate-400 text-sm line-clamp-3 mb-4 prose prose-invert prose-xs max-w-none">
                    <ReactMarkdown>{note.content}</ReactMarkdown>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Badge 
                        variant="secondary" 
                        className="bg-blue-500/10 text-blue-400 border-none flex items-center gap-1 cursor-pointer hover:bg-blue-500/20 transition-colors"
                        onClick={() => navigate('/flashcards')}
                      >
                        <BrainCircuit className="w-3 h-3" />
                        Flashcards
                      </Badge>
                      <Badge 
                        variant="secondary" 
                        className="bg-green-500/10 text-green-400 border-none flex items-center gap-1 cursor-pointer hover:bg-green-500/20 transition-colors"
                        onClick={() => navigate('/quizzes')}
                      >
                        <ClipboardList className="w-3 h-3" />
                        Quiz
                      </Badge>
                    </div>
                    <Dialog>
                      <DialogTrigger
                        render={
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                            onClick={() => setSelectedNote(note)}
                          />
                        }
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-slate-900 border-slate-800">
                        <DialogHeader>
                          <DialogTitle className="text-2xl font-bold text-white">{selectedNote?.title}</DialogTitle>
                        </DialogHeader>
                        <div className="mt-4 prose prose-invert prose-sm max-w-none">
                          <ReactMarkdown>{selectedNote?.content}</ReactMarkdown>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
