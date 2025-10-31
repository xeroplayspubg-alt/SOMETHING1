import React, { useState, useEffect } from 'react';
import type { StudyCircle } from '../types';
import { geminiService, isMockMode } from '../services/geminiService';
import { circleService } from '../services/circleService';
import { CirclesIcon, UserIcon, SparklesIcon, CloseIcon } from './icons';

interface CirclesViewProps {
    onSelectCircle: (circleId: string) => void;
}

const CirclesView: React.FC<CirclesViewProps> = ({ onSelectCircle }) => {
    const [allCircles, setAllCircles] = useState<StudyCircle[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [displayedCircles, setDisplayedCircles] = useState<StudyCircle[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

    useEffect(() => {
        const fetchCircles = async () => {
            setIsLoading(true);
            try {
                const circles = await circleService.getCircles();
                setAllCircles(circles);
                setDisplayedCircles(circles);
            } catch (err) {
                setError("Could not load circles.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchCircles();
    }, []);

    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            return;
        }
        setIsSearching(true);
        setError('');
        setHasSearched(true);
        try {
            const relevantIds = await geminiService.findCircles(searchTerm, allCircles);
            const filtered = allCircles.filter(c => relevantIds.includes(c.id));
            setDisplayedCircles(filtered);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setDisplayedCircles([]);
        } finally {
            setIsSearching(false);
        }
    };
    
    const handleClear = () => {
        setSearchTerm('');
        setDisplayedCircles(allCircles);
        setError('');
        setHasSearched(false);
    };
    
    if (isLoading) {
        return <div className="text-center p-8">Loading circles...</div>;
    }

    return (
        <div className="space-y-6 pb-20 md:pb-0">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Discover Circles</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    {isMockMode ? "Find your study community by searching below." : "Ask a question to find the perfect study group."}
                </p>
            </div>

            <div className="sticky top-0 z-10 py-2 bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="e.g., 'Find circles about machine learning'"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                     <button
                        onClick={handleSearch}
                        disabled={isSearching}
                        className="flex-shrink-0 px-4 py-2 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary/90 disabled:bg-gray-400 flex items-center justify-center"
                        aria-label="Search"
                    >
                        {isSearching ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                           <SparklesIcon className="w-5 h-5" />
                        )}
                    </button>
                    {hasSearched && (
                         <button onClick={handleClear} className="flex-shrink-0 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600" aria-label="Clear search">
                            <CloseIcon className="w-5 h-5" />
                         </button>
                    )}
                </div>
                 {error && <p className="text-red-500 mt-2">{error}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedCircles.map(circle => (
                    <div
                        key={circle.id}
                        className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg cursor-pointer transform hover:-translate-y-1 transition-transform duration-200 border border-transparent hover:border-primary/50"
                        onClick={() => onSelectCircle(circle.id)}
                    >
                        <div className="flex items-center mb-3">
                            <div className="p-2 bg-primary/10 dark:bg-mint-green/20 rounded-full mr-4">
                               <CirclesIcon className="w-6 h-6 text-primary dark:text-mint-green" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white truncate">{circle.name}</h2>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 h-20 overflow-hidden text-ellipsis">
                            {circle.description}
                        </p>
                        <div className="flex items-center mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <UserIcon className="w-5 h-5 text-gray-400 mr-2"/>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{circle.members.length} members</span>
                        </div>
                    </div>
                ))}
            </div>
            {displayedCircles.length === 0 && hasSearched && !isSearching && (
                <div className="text-center py-12 col-span-full">
                    <p className="text-gray-500 dark:text-gray-400">No circles found matching your search.</p>
                </div>
            )}
        </div>
    );
};

export default CirclesView;