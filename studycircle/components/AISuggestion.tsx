import React, { useState, useEffect } from 'react';
import type { User, Task, StudyCircle } from '../types';
import { geminiService } from '../services/geminiService'; // Ensure this service is correctly implemented
import { SparklesIcon } from './icons';

interface AISuggestionProps {
    user: User;
    tasks: Task[];
    circles: StudyCircle[];
}

const AISuggestion: React.FC<AISuggestionProps> = ({ user, tasks, circles }) => {
    const [suggestion, setSuggestion] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSuggestion = async () => {
            try {
                setLoading(true);
                setError('');
                // This call uses geminiService - ensure your backend supports this.
                const result = await geminiService.getAIStudySuggestion(user, tasks, circles);
                setSuggestion(result);
            } catch (err) {
                setError('Could not load AI suggestion.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchSuggestion();
    }, [user, tasks, circles]);

    // Base classes for the card, ensuring consistent styling
    const baseCardClasses = "p-6 rounded-xl shadow-lg border border-transparent hover:border-blue-500 transition-all text-white h-full flex flex-col justify-between";
    const gradientClasses = "bg-gradient-to-br from-blue-700 to-indigo-800 dark:from-blue-900 dark:to-indigo-950";

    if (loading) {
        return (
            <div className={`${baseCardClasses} ${gradientClasses} animate-pulse`}>
                <div className="h-5 bg-blue-500/50 dark:bg-blue-700/50 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-blue-400/50 dark:bg-blue-600/50 rounded w-full mb-2"></div>
                <div className="h-4 bg-blue-400/50 dark:bg-blue-600/50 rounded w-5/6"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 p-6 rounded-xl shadow-lg h-full">
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className={`${baseCardClasses} ${gradientClasses}`}>
            <div className="flex items-center mb-3">
                <SparklesIcon className="w-6 h-6 text-mint-green mr-3" />
                <h3 className="text-xl font-semibold">Your AI Study Tip</h3>
            </div>
            <p className="text-blue-200 text-base">{suggestion}</p>
        </div>
    );
};

export default AISuggestion;
