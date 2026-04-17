import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BrainCircuit, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/src/contexts/AuthContext';

interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export function Flashcards() {
  const { user } = useAuth();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetch(`/api/flashcards/${user.uid}`)
        .then(res => res.json())
        .then(data => {
          setFlashcards(data);
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch flashcards:', err);
          setLoading(false);
        });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500 mb-4" />
        <p className="text-slate-400">Loading your flashcards...</p>
      </div>
    );
  }

  if (flashcards.length === 0) {
    return (
      <div className="text-center py-12">
        <BrainCircuit className="w-16 h-16 text-slate-700 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-300">No Flashcards Yet</h2>
        <p className="text-slate-500 mt-2">Create some smart notes to generate flashcards automatically!</p>
      </div>
    );
  }

  const currentCard = flashcards[currentIndex];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">Flashcards</h1>
          <p className="text-slate-500 font-medium mt-1">Master your notes through active recall.</p>
        </div>
        <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/20 px-4 py-1 font-bold">
          {currentIndex + 1} / {flashcards.length}
        </Badge>
      </header>

      <div className="max-w-2xl mx-auto">
        <div className="perspective-1000 h-[450px] w-full relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex + (isFlipped ? '-back' : '-front')}
              initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0, scale: 0.9 }}
              animate={{ rotateY: 0, opacity: 1, scale: 1 }}
              exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, type: 'spring', damping: 20 }}
              onClick={() => setIsFlipped(!isFlipped)}
              className={cn(
                "w-full h-full rounded-[32px] p-12 flex flex-col items-center justify-center text-center cursor-pointer shadow-2xl border transition-all duration-500",
                isFlipped 
                  ? "bg-slate-900 border-purple-500/30 shadow-purple-500/5" 
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              )}
            >
              <div className="absolute top-8 left-8">
                <BrainCircuit className={cn("w-8 h-8 transition-colors", isFlipped ? "text-purple-400" : "text-slate-700")} />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 mb-6">
                {isFlipped ? 'Answer' : 'Question'}
              </p>
              <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
                {isFlipped ? currentCard.answer : currentCard.question}
              </h2>
              <div className="absolute bottom-8 flex items-center gap-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                <RotateCcw className="w-3 h-3" />
                Click to flip
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex justify-center gap-4 mt-10">
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => {
              setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
              setIsFlipped(false);
            }}
            className="bg-slate-950 border-slate-800 hover:bg-slate-900 h-14 px-8 rounded-2xl font-bold"
          >
            <ChevronLeft className="w-5 h-5 mr-2" />
            Previous
          </Button>
          <Button 
            onClick={() => {
              setCurrentIndex((prev) => (prev + 1) % flashcards.length);
              setIsFlipped(false);
            }}
            className="bg-white hover:bg-slate-100 text-black h-14 px-10 rounded-2xl font-black shadow-xl shadow-white/5 transition-all active:scale-95"
          >
            Next
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
