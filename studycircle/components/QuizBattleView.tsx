// Fix: Provide full content for QuizBattleView.tsx to resolve module not found error.
import React, { useState, useEffect, useMemo } from 'react';
import type { QuizBattle, StudyCircle, User } from '../types';
import { geminiService } from '../services/geminiService';
import { quizBattleService } from '../services/quizBattleService';
import { SparklesIcon, LightningIcon, TrophyIcon } from './icons';

interface QuizBattleViewProps {
    circle: StudyCircle;
    user: User;
}

const QuizLobby: React.FC<{ circle: StudyCircle, user: User, onQuizCreated: (quiz: QuizBattle) => void }> = ({ circle, user, onQuizCreated }) => {
    const [topic, setTopic] = useState('');
    const [count, setCount] = useState(5);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setError('Please enter a topic for the quiz.');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const questions = await geminiService.generateQuiz(topic, count);
            const newQuiz: QuizBattle = {
                id: `quiz-${Date.now()}`,
                circleId: circle.id,
                topic,
                questions,
                participants: {},
                status: 'waiting',
                createdAt: new Date().toISOString(),
            };
            onQuizCreated(newQuiz);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to generate quiz.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md max-w-lg mx-auto mt-8">
            <h3 className="text-xl font-bold mb-4 flex items-center"><LightningIcon className="w-6 h-6 mr-2 text-yellow-500" /> Start a Quiz Battle</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Challenge your circle members with an AI-generated quiz!</p>
            <div className="space-y-4">
                <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Quiz Topic (e.g., 'Linear Algebra Basics')" className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg focus:ring-2 focus:ring-primary" />
                <div className="flex items-center gap-4">
                    <label htmlFor="q-count" className="text-sm font-medium">Number of questions:</label>
                    <input id="q-count" type="number" value={count} onChange={(e) => setCount(Math.max(3, parseInt(e.target.value, 10) || 3))} min="3" max="15" className="w-24 px-3 py-1 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg" />
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <button onClick={handleGenerate} disabled={isLoading} className="w-full py-2 px-4 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary/90 disabled:bg-gray-400 flex items-center justify-center gap-2">
                    {isLoading ? 'Generating...' : <><SparklesIcon className="w-5 h-5"/> Generate Quiz</>}
                </button>
            </div>
        </div>
    );
};

const QuizInProgress: React.FC<{ quiz: QuizBattle, user: User }> = ({ quiz, user }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const question = quiz.questions[currentQuestionIndex];
    const userAnswer = quiz.participants[user.id]?.answers[question.id];

    const handleSelect = (option: string) => {
        if (userAnswer) return; 
        setSelectedOption(option);
        quizBattleService.submitAnswer(quiz.id, user.id, question.id, option);
    };

    useEffect(() => {
        const timer = setInterval(() => {
            if (currentQuestionIndex < quiz.questions.length - 1) {
                setCurrentQuestionIndex(i => i + 1);
                setSelectedOption(null);
            }
        }, 15000); // 15s per question
        return () => clearInterval(timer);
    }, [currentQuestionIndex, quiz.questions.length]);

    if (!question) return <div className="text-center p-8">Loading question...</div>;

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md max-w-2xl mx-auto mt-8">
            <div className="mb-4">
                <p className="text-sm text-gray-500">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
                <h2 className="text-2xl font-bold mt-1">{question.question}</h2>
            </div>
            <div className="space-y-3">
                {question.options.map(option => {
                    const isSelected = selectedOption === option;
                    const isCorrect = userAnswer && option === question.correctAnswer;
                    const isIncorrect = userAnswer && userAnswer === option && option !== question.correctAnswer;
                    
                    let buttonClass = 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600';
                    if (isCorrect) buttonClass = 'bg-green-500 text-white';
                    if (isIncorrect) buttonClass = 'bg-red-500 text-white';

                    return (
                        <button key={option} onClick={() => handleSelect(option)} disabled={!!userAnswer} 
                                className={`w-full text-left p-4 rounded-lg text-lg font-medium transition-colors ${buttonClass}`}>
                            {option}
                        </button>
                    )
                })}
            </div>
        </div>
    );
};

const QuizFinished: React.FC<{ quiz: QuizBattle, user: User, circleId: string }> = ({ quiz, user, circleId }) => {
    const sortedParticipants = useMemo(() => {
        return Object.values(quiz.participants).sort((a, b) => b.score - a.score);
    }, [quiz.participants]);
    
    return (
         <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md max-w-lg mx-auto text-center mt-8">
            <TrophyIcon className="w-16 h-16 mx-auto text-yellow-400" />
            <h2 className="text-3xl font-bold mt-2">Battle Over!</h2>
            <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">Winner: {sortedParticipants[0]?.name || 'N/A'}</p>
            <div className="my-6 space-y-2 text-left">
                <h3 className="font-bold">Leaderboard:</h3>
                {sortedParticipants.map((p, index) => (
                    <div key={p.userId} className={`p-2 rounded-lg flex justify-between items-center ${p.userId === user.id ? 'bg-primary/10 dark:bg-mint-green/10' : ''}`}>
                        <span>{index+1}. {p.name}</span>
                        <span className="font-bold">{p.score} pts</span>
                    </div>
                ))}
            </div>
            <button onClick={() => quizBattleService.resetQuiz(circleId)} className="w-full py-2 bg-gray-200 dark:bg-gray-700 font-semibold rounded-lg">
                Play Again
            </button>
        </div>
    )
};


const QuizBattleView: React.FC<QuizBattleViewProps> = ({ circle, user }) => {
    const [quiz, setQuiz] = useState<QuizBattle | null>(null);

    useEffect(() => {
        const unsubscribe = quizBattleService.subscribeToQuiz(circle.id, setQuiz);
        return () => unsubscribe();
    }, [circle.id]);
    
    const handleQuizCreated = (newQuiz: QuizBattle) => {
        quizBattleService.createQuiz(newQuiz);
        quizBattleService.joinQuiz(newQuiz.id, user);
    };

    const handleJoin = () => {
        if (quiz) {
            quizBattleService.joinQuiz(quiz.id, user);
        }
    };
    
    if (!quiz) {
        return <QuizLobby circle={circle} user={user} onQuizCreated={handleQuizCreated} />;
    }

    if (quiz.status === 'waiting') {
        const hasJoined = !!quiz.participants[user.id];
        return (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md max-w-lg mx-auto text-center mt-8">
                <h2 className="text-2xl font-bold">Quiz Battle is starting!</h2>
                <p className="text-gray-500 dark:text-gray-400 my-2">Topic: <span className="font-semibold text-primary dark:text-mint-green">{quiz.topic}</span></p>
                <div className="my-6">
                    <h3 className="font-bold mb-2">Players Joined:</h3>
                    <div className="flex flex-wrap justify-center gap-4">
                        {Object.values(quiz.participants).map(p => (
                            <div key={p.userId} className="flex flex-col items-center">
                                <img src={p.avatarUrl || `https://picsum.photos/seed/${p.userId}/100/100`} alt={p.name} className="w-12 h-12 rounded-full" />
                                <span className="text-sm mt-1">{p.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
                {!hasJoined ? (
                    <button onClick={handleJoin} className="w-full py-2 bg-green-500 text-white font-semibold rounded-lg">Join Battle!</button>
                ) : (
                    <p className="text-green-600">You're in! Waiting for the quiz to start...</p>
                )}
                <button onClick={() => quizBattleService.startQuiz(quiz.id)} className="mt-4 w-full py-2 bg-primary text-white font-semibold rounded-lg">Start Quiz Now</button>
            </div>
        );
    }

    if (quiz.status === 'in-progress') {
        return <QuizInProgress quiz={quiz} user={user} />;
    }
    
    if (quiz.status === 'finished') {
        return <QuizFinished quiz={quiz} user={user} circleId={circle.id} />;
    }

    return null;
};

export default QuizBattleView;
