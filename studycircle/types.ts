// Fix: Provide full content for types.ts to resolve module not found errors.
export type View = 'dashboard' | 'circles' | 'pomodoro' | 'ai-buddy' | 'flashcards';

export interface User {
  id: string;
  name: string;
  email: string;
  streakDays: number;
  totalStudyMinutes: number;
  avatarUrl?: string;
}

export interface Task {
  id:string;
  title: string;
  completed: boolean;
}

export interface Note {
  id: string;
  authorId: string;
  content: string;
  createdAt: string; // ISO string
  lastEditedBy?: string;
}

export interface StudyCircle {
  id: string;
  name: string;
  description: string;
  members: string[];
  notes?: Note[];
}

export interface Message {
  id: string;
  authorId: 'user' | 'ai' | string;
  text: string;
  timestamp: string; // ISO string
  type: 'text' | 'image' | 'file';
  authorName?: string;
  authorAvatarUrl?: string;
}

export interface StudyFlowTask {
  id: string;
  day: number;
  title: string;
  description: string;
  isCompleted: boolean;
  pomodoroSessions: number;
  flashcardTopics: string[];
}

export interface StudyFlow {
  id: string;
  title: string;
  tasks: StudyFlowTask[];
  createdAt: string; // ISO string
}

export interface StudyFlowConfig {
  durationDays: number;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface CirclePresence {
  userId: string;
  name: string;
  avatarUrl?: string;
  isOnline: boolean;
  lastUpdated: number; // timestamp
  isStudying?: boolean;
  isTyping?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string; // one of the options
  explanation: string;
}

export interface QuizParticipant {
  userId: string;
  name: string;
  avatarUrl?: string;
  score: number;
  answers: { [questionId: string]: string };
}

export interface QuizBattle {
  id: string;
  circleId: string;
  topic: string;
  questions: QuizQuestion[];
  participants: { [userId: string]: QuizParticipant };
  status: 'waiting' | 'in-progress' | 'finished';
  createdAt: string; // ISO string
  startedAt?: string; // ISO string
  endsAt?: string; // ISO string
}

export interface ScreenAnalysis {
  summary: string;
  codeSnippets: string[];
  suggestedActions: string[];
}

export interface SharedFramePayload {
  circleId: string;
  sharerId: string;
  frameDataUrl: string; // base64 data URL
  timestamp: number;
}

export interface StudyBuddyProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  subjects: string[];
  streak: number;
  activityTime: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
}

export interface BuddyRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  // Denormalized data for easier UI rendering
  fromUserName?: string;
  fromUserAvatarUrl?: string;
}