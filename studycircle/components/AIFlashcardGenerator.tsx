// Fix: Provide full content for AIFlashcardGenerator.tsx to resolve module not found error.
import React, { useState } from 'react';
import type { Flashcard } from '../types';
import { geminiService } from '../services/geminiService';
import { SparklesIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';

const AIFlashcardGenerator: React.FC = () => {
    const [topic, setTopic] = useState('');
    const [count, setCount] = useState(5);
    const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [currentCard, setCurrentCard] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setError('Please enter a topic.');
            return;
        }
        setIsLoading(true);
        setError('');
        setFlashcards([]);
        setCurrentCard(0);
        setIsFlipped(false);
        try {
            const cards = await geminiService.generateFlashcards(topic, count);
            setFlashcards(cards);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleNext = () => {
        if (flashcards.length === 0) return;
        setIsFlipped(false);
        setTimeout(() => setCurrentCard(prev => (prev + 1) % flashcards.length), 150);
    };

    const handlePrev = () => {
        if (flashcards.length === 0) return;
        setIsFlipped(false);
        setTimeout(() => setCurrentCard(prev => (prev - 1 + flashcards.length) % flashcards.length), 150);
    };

    return (
        <div className="space-y-6 pb-20 md:pb-0">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Flashcard Generator</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Create a set of flashcards on any topic in seconds.</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                <h3 className="text-xl font-bold mb-4 flex items-center"><SparklesIcon className="w-6 h-6 mr-2 text-primary dark:text-mint-green" /> Create New Deck</h3>
                <div className="space-y-4">
                    <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Enter a topic (e.g., 'React Hooks')" className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg focus:ring-2 focus:ring-primary" />
                    <div className="flex items-center gap-4">
                        <label htmlFor="count" className="text-sm font-medium">Number of cards:</label>
                        <input id="count" type="number" value={count} onChange={(e) => setCount(Math.max(1, parseInt(e.target.value, 10) || 1))} min="1" max="20" className="w-24 px-3 py-1 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg" />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button onClick={handleGenerate} disabled={isLoading} className="w-full py-2 px-4 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary/90 disabled:bg-gray-400 flex items-center justify-center">
                        {isLoading ? (<><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Generating...</>) : 'Generate Flashcards'}
                    </button>
                </div>
            </div>

            {isLoading && (
                <div className="text-center p-8">
                    <p>Generating your flashcards... this might take a moment.</p>
                </div>
            )}

            {flashcards.length > 0 && (
                <div className="space-y-4">
                    <div className="perspective-1000">
                        <div onClick={() => setIsFlipped(!isFlipped)} className={`relative w-full h-64 md:h-80 rounded-xl shadow-lg cursor-pointer transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                            {/* Front of card */}
                            <div className="absolute w-full h-full bg-white dark:bg-gray-700 p-6 rounded-xl flex flex-col justify-center items-center backface-hidden">
                                <span className="absolute top-4 left-4 text-sm text-gray-400">Question</span>
                                <p className="text-2xl font-semibold text-center text-gray-800 dark:text-white">{flashcards[currentCard].question}</p>
                            </div>
                             {/* Back of card */}
                            <div className="absolute w-full h-full bg-pastel-blue dark:bg-primary/50 p-6 rounded-xl flex flex-col justify-center items-center backface-hidden rotate-y-180">
                                <span className="absolute top-4 left-4 text-sm text-gray-600 dark:text-gray-200">Answer</span>
                                <p className="text-lg text-center text-gray-800 dark:text-white">{flashcards[currentCard].answer}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center">
                        <button onClick={handlePrev} className="p-3 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"><ChevronLeftIcon className="w-6 h-6" /></button>
                        <span className="font-semibold">{currentCard + 1} / {flashcards.length}</span>
                        <button onClick={handleNext} className="p-3 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"><ChevronRightIcon className="w-6 h-6" /></button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIFlashcardGenerator;
