export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  avatarMood: 'happy' | 'glowing' | 'tired' | 'sad' | 'cool' | 'nerd';
  avatar?: string;
  productivityScore: number;
  lastSessionDate: string;
  studyStreak: number;
  goals: {
    academic: number; // 0-100
    skills: number;   // 0-100
    sideHustles: number; // 0-100
  };
  examDate?: string;
  notifications?: boolean;
  isPublic?: boolean;
  bio?: string;
  primaryFocus?: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  metadata: string[];
  createdAt: string;
  flashcardIds: string[];
  quizId?: string;
  summary?: string;
}

export interface Flashcard {
  id: string;
  noteId: string;
  question: string;
  answer: string;
}

export interface Quiz {
  id: string;
  noteId: string;
  questions: {
    question: string;
    options: string[];
    correctAnswer: string;
  }[];
  score?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
