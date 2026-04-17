import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ClipboardList, 
  CheckCircle2, 
  XCircle,
  ArrowRight,
  Trophy,
  Loader2,
  BookOpen,
  Sparkles,
  Search,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/src/contexts/AuthContext';
import { generateTopicQuiz } from '@/src/services/geminiService';
import { toast } from 'sonner';

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

interface GradingScale {
  range: string;
  grade: string;
  level: string;
}

interface Quiz {
  id: string;
  noteId?: string;
  topic?: string;
  questions: QuizQuestion[];
  score: number;
  gradingScale?: GradingScale[];
}

export function Quizzes() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTopic, setSearchTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (user) {
      fetch(`/api/quizzes/${user.uid}`)
        .then(res => res.json())
        .then(data => {
          setQuizzes(data);
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch quizzes:', err);
          setLoading(false);
        });
    }
  }, [user]);

  const handleGenerateTopicQuiz = async () => {
    if (!searchTopic.trim()) {
      toast.error('Please enter a topic');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateTopicQuiz(searchTopic);
      const newQuiz: Quiz = {
        id: 'ai-' + Date.now(),
        topic: result.topic,
        questions: result.questions,
        score: 0,
        gradingScale: result.gradingScale
      };
      setActiveQuiz(newQuiz);
      toast.success(`AI generated a 20-question quiz on ${result.topic}!`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate AI quiz');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (isAnswered || !activeQuiz) return;
    setSelectedOption(option);
    setIsAnswered(true);
    if (option === activeQuiz.questions[currentQuestion].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = async () => {
    if (!activeQuiz) return;
    if (currentQuestion < activeQuiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
      // Save score to backend if it's a note-based quiz
      if (activeQuiz.id.startsWith('ai-')) return; // Don't save topic-based quiz scores for now
      
      try {
        await fetch(`/api/quizzes/${activeQuiz.id}/score`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score: score + (selectedOption === activeQuiz.questions[currentQuestion].correctAnswer ? 1 : 0) })
        });
        // Refresh quizzes list
        const res = await fetch(`/api/quizzes/${user?.uid}`);
        const data = await res.json();
        setQuizzes(data);
      } catch (err) {
        console.error('Failed to update quiz score:', err);
      }
    }
  };

  const getGrade = (currentScore?: number) => {
    const finalScore = currentScore !== undefined ? currentScore : score;
    if (!activeQuiz?.gradingScale) {
      // Default grading if none provided
      const percentage = (finalScore / activeQuiz!.questions.length) * 100;
      if (percentage >= 90) return { grade: 'A', level: 'Expert' };
      if (percentage >= 80) return { grade: 'B', level: 'Advanced' };
      if (percentage >= 70) return { grade: 'C', level: 'Intermediate' };
      return { grade: 'D', level: 'Beginner' };
    }
    const percentage = (finalScore / activeQuiz.questions.length) * 100;
    if (percentage >= 90) return activeQuiz.gradingScale.find(g => g.grade === 'A' || g.level.includes('Expert')) || activeQuiz.gradingScale[0];
    if (percentage >= 80) return activeQuiz.gradingScale.find(g => g.grade === 'B' || g.level.includes('Advanced')) || activeQuiz.gradingScale[1];
    if (percentage >= 70) return activeQuiz.gradingScale.find(g => g.grade === 'C' || g.level.includes('Intermediate')) || activeQuiz.gradingScale[2];
    return activeQuiz.gradingScale[activeQuiz.gradingScale.length - 1];
  };

  const handleRetake = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestion(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowResult(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500 mb-4" />
        <p className="text-slate-400">Loading your quizzes...</p>
      </div>
    );
  }

  if (!activeQuiz && !showResult) {
    return (
      <div className="space-y-10">
        <header>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">Quizzes</h1>
          <p className="text-slate-500 font-medium mt-1">Master any topic with AI-generated challenges.</p>
        </header>

        <Tabs defaultValue="topic" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-950 mb-10 p-1 rounded-2xl h-14">
            <TabsTrigger value="topic" className="data-[state=active]:bg-white data-[state=active]:text-black rounded-xl font-bold transition-all">
              <Zap className="w-4 h-4 mr-2" />
              AI Topic Quiz
            </TabsTrigger>
            <TabsTrigger value="notes" className="data-[state=active]:bg-white data-[state=active]:text-black rounded-xl font-bold transition-all">
              <BookOpen className="w-4 h-4 mr-2" />
              From My Notes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="topic" className="space-y-6">
            <Card className="bg-slate-900 border-slate-800 border-dashed rounded-[32px] overflow-hidden">
              <CardContent className="p-12 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-purple-500/10 rounded-3xl flex items-center justify-center mb-6 rotate-3">
                  <Sparkles className="text-purple-400 w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black mb-3">Generate a 20-Question Quiz</h3>
                <p className="text-slate-500 mb-8 max-w-md font-medium">
                  Enter any subject, and the AI will create a comprehensive test to evaluate your mastery.
                </p>
                <div className="flex w-full max-w-md gap-3">
                  <Input 
                    placeholder="Enter a subject..." 
                    value={searchTopic}
                    onChange={(e) => setSearchTopic(e.target.value)}
                    className="bg-slate-950 border-slate-800 h-14 px-6 rounded-xl font-medium focus:ring-purple-500/20"
                  />
                  <Button 
                    onClick={handleGenerateTopicQuiz} 
                    disabled={isGenerating} 
                    className="bg-white hover:bg-slate-100 text-black h-14 w-14 rounded-xl shadow-xl shadow-white/5 transition-all active:scale-90"
                  >
                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            {quizzes.length === 0 ? (
              <div className="text-center py-12">
                <ClipboardList className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-300">No Quizzes Yet</h2>
                <p className="text-slate-500 mt-2">Create some smart notes to generate quizzes automatically!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quizzes.map((quiz, i) => (
                  <Card key={quiz.id} className="bg-slate-900 border-slate-800 hover:border-purple-500/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg">Quiz #{i + 1}</CardTitle>
                      <BookOpen className="w-5 h-5 text-purple-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center mb-4">
                        <p className="text-slate-400 text-sm">{quiz.questions.length} Questions</p>
                        {quiz.score > 0 && (
                          <div className="flex flex-col items-end gap-1">
                            <Badge className="bg-green-500/10 text-green-400 border-none">
                              Best: {quiz.score}/{quiz.questions.length}
                            </Badge>
                            <div className="w-20 h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-green-500" 
                                style={{ width: `${(quiz.score / quiz.questions.length) * 100}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => handleRetake(quiz)}
                          variant={quiz.score > 0 ? "outline" : "default"} 
                          className={cn(
                            "flex-1",
                            quiz.score > 0 ? "border-slate-800 hover:bg-purple-600 hover:text-white" : "bg-purple-600 hover:bg-purple-700"
                          )}
                        >
                          {quiz.score > 0 ? 'Retake Quiz' : 'Start Quiz'}
                        </Button>
                        {quiz.score > 0 && (
                          <Button 
                            variant="secondary"
                            className="bg-slate-800 hover:bg-slate-700"
                            onClick={() => {
                              setActiveQuiz(quiz);
                              setScore(quiz.score);
                              setShowResult(true);
                            }}
                          >
                            Results
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  if (showResult && activeQuiz) {
    const gradeInfo = getGrade();
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-6">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-yellow-500/20 rounded-full flex items-center justify-center"
        >
          <Trophy className="text-yellow-500 w-12 h-12" />
        </motion.div>
        <div className="text-center">
          <h2 className="text-3xl font-bold">Quiz Completed!</h2>
          <p className="text-slate-400 mt-2">You scored {score} out of {activeQuiz.questions.length}</p>
          {activeQuiz.gradingScale && (
            <div className="mt-4 flex flex-col items-center">
              <Badge className="bg-purple-600 text-white text-lg px-4 py-1 mb-1">Grade: {gradeInfo?.grade}</Badge>
              <span className="text-purple-400 font-bold uppercase tracking-widest text-xs">Level: {gradeInfo?.level}</span>
            </div>
          )}
        </div>
        <Card className="bg-slate-900 border-slate-800 w-full max-w-md">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between text-sm">
              <span>Accuracy</span>
              <span className="font-bold">{Math.round((score / activeQuiz.questions.length) * 100)}%</span>
            </div>
            <Progress value={(score / activeQuiz.questions.length) * 100} className="h-2 bg-slate-800" indicatorClassName="bg-green-500" />
          </CardContent>
        </Card>
        <Button onClick={() => {
          setActiveQuiz(null);
          setShowResult(false);
          setScore(0);
          setCurrentQuestion(0);
        }} className="bg-purple-600 hover:bg-purple-700">
          Back to Quizzes
        </Button>
      </div>
    );
  }

  const question = activeQuiz!.questions[currentQuestion];

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quizzes</h1>
          <p className="text-slate-400 mt-1">Test your knowledge and earn productivity points.</p>
        </div>
        <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/20">
          Question {currentQuestion + 1} / {activeQuiz!.questions.length}
        </Badge>
      </header>

      <div className="max-w-2xl mx-auto space-y-6">
        <Progress value={((currentQuestion + 1) / activeQuiz!.questions.length) * 100} className="h-1 bg-slate-800" />
        
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-xl leading-relaxed">
              {question.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {question.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleOptionSelect(option)}
                className={cn(
                  "w-full p-4 rounded-xl border text-left transition-all flex justify-between items-center",
                  selectedOption === option 
                    ? (option === question.correctAnswer ? "bg-green-500/10 border-green-500 text-green-400" : "bg-red-500/10 border-red-500 text-red-400")
                    : (isAnswered && option === question.correctAnswer ? "bg-green-500/10 border-green-500 text-green-400" : "bg-slate-950 border-slate-800 hover:border-slate-700")
                )}
              >
                <span>{option}</span>
                {isAnswered && option === question.correctAnswer && <CheckCircle2 className="w-5 h-5" />}
                {isAnswered && selectedOption === option && option !== question.correctAnswer && <XCircle className="w-5 h-5" />}
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button 
            disabled={!isAnswered}
            onClick={handleNext}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {currentQuestion === activeQuiz!.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
