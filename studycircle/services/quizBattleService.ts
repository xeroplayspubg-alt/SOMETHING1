// Fix: Provide full content for quizBattleService.ts to resolve module not found error.
import type { QuizBattle, QuizParticipant, User } from '../types';

type QuizCallback = (quiz: QuizBattle | null) => void;

// In-memory store for a single mock quiz battle
let currentQuiz: QuizBattle | null = null;
let listeners: QuizCallback[] = [];

const notifyListeners = () => {
    listeners.forEach(cb => cb(currentQuiz ? { ...currentQuiz } : null));
};

const subscribeToQuiz = (circleId: string, callback: QuizCallback): (() => void) => {
    listeners.push(callback);
    if (currentQuiz && currentQuiz.circleId === circleId) {
        callback(currentQuiz);
    } else {
        callback(null);
    }
    
    return () => {
        listeners = listeners.filter(l => l !== callback);
    };
};

const createQuiz = (quiz: QuizBattle) => {
    currentQuiz = quiz;
    notifyListeners();
};

const joinQuiz = (quizId: string, user: User) => {
    if (currentQuiz && currentQuiz.id === quizId && !currentQuiz.participants[user.id]) {
        const participant: QuizParticipant = {
            userId: user.id,
            name: user.name,
            avatarUrl: user.avatarUrl,
            score: 0,
            answers: {},
        };
        currentQuiz.participants[user.id] = participant;
        notifyListeners();
    }
};

const startQuiz = (quizId: string) => {
    if (currentQuiz && currentQuiz.id === quizId) {
        currentQuiz.status = 'in-progress';
        currentQuiz.startedAt = new Date().toISOString();
        const duration = currentQuiz.questions.length * 15 * 1000; // 15s per question
        currentQuiz.endsAt = new Date(Date.now() + duration).toISOString();
        notifyListeners();

        setTimeout(() => {
            if (currentQuiz?.id === quizId) {
                currentQuiz.status = 'finished';
                notifyListeners();
            }
        }, duration);
    }
};

const submitAnswer = (quizId: string, userId: string, questionId: string, answer: string) => {
     if (currentQuiz && currentQuiz.id === quizId && currentQuiz.participants[userId]) {
        currentQuiz.participants[userId].answers[questionId] = answer;
        
        const question = currentQuiz.questions.find(q => q.id === questionId);
        if (question && question.correctAnswer === answer) {
            currentQuiz.participants[userId].score += 10;
        }
        notifyListeners();
    }
};

const resetQuiz = (circleId: string) => {
    if (currentQuiz && currentQuiz.circleId === circleId) {
        currentQuiz = null;
        notifyListeners();
    }
}

export const quizBattleService = {
    subscribeToQuiz,
    createQuiz,
    joinQuiz,
    startQuiz,
    submitAnswer,
    resetQuiz,
};
