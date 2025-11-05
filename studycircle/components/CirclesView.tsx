import React, { useState, useEffect } from 'react';
import type { StudyCircle } from '../types';
import { geminiService, isMockMode } from '../services/geminiService';
import { circleService } from '../services/circleService';
import { CirclesIcon, UserIcon, SparklesIcon, CloseIcon } from './icons';

interface CirclesViewProps {
    onSelectCircle: (circleId: string) => void;
}

// Helper to mock visual properties (color, tags) based on the circle name, 
// as the actual StudyCircle type cannot be modified here.
const getCircleVisuals = (circleName: string) => {
    const nameLower = circleName.toLowerCase();
    let colorKey = 'primary';
    let mockTags: string[] = [];

    if (nameLower.includes('machine learning') || nameLower.includes('quantum')) {
        colorKey = 'indigo';
        mockTags = ['#AI', '#DataScience', '#Physics'];
    } else if (nameLower.includes('frontend') || nameLower.includes('python')) {
        colorKey = 'teal';
        mockTags = ['#Code', '#Algorithms', '#WebDev'];
    } else if (nameLower.includes('calculus') || nameLower.includes('history')) {
        colorKey = 'red';
        mockTags = ['#Math', '#History', '#Humanities'];
    }
    
    // Tailwind classes mapping for a simple color system
    const colorClasses: Record<string, { bg: string, text: string, border: string }> = {
        primary: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary' },
        indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-500' },
        teal: { bg: 'bg-teal-100 dark:bg-teal-900', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-500' },
        red: { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-600 dark:text-red-400', border: 'border-red-500' },
    };

    return { colorClasses: colorClasses[colorKey], mockTags };
};

const CirclesView: React.FC<CirclesViewProps> = ({ onSelectCircle }) => {
    const [allCircles, setAllCircles] = useState<StudyCircle[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [displayedCircles, setDisplayedCircles] = useState<StudyCircle[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    // New state for quick filtering
    const [activeFilter, setActiveFilter] = useState<string>('Trending');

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

    // Quick filter categories
    const quickFilters = ['Trending', 'Newest', 'Technology', 'Math & Science', 'Arts & Humanities'];

    if (isLoading) {
        return <div className="text-center p-8">Loading circles...</div>;
    }

    return (
        <div className="space-y-8 pb-20 md:pb-0">
            {/* Masterpiece Header */}
            <div>
                <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Discover Your Next Community</h1>
                <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">
                    Browse trending study groups or use the power of AI to find the perfect fit.
                </p>
                {/* Quick Filter Bar */}
                <div className="flex flex-wrap gap-3 mt-4">
                    {quickFilters.map(filter => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`
                                px-4 py-1.5 text-sm font-semibold rounded-full transition-all duration-200
                                ${activeFilter === filter
                                    ? 'bg-primary text-white shadow-md'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}
                            `}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* Search Bar (Sticky for UX) */}
            <div className="sticky top-0 z-10 py-4 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder={isMockMode ? "e.g., 'Find circles about machine learning'" : "Ask a question to find the perfect study group..."}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-inner focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                    />
                     <button
                        onClick={handleSearch}
                        disabled={isSearching}
                        className="flex-shrink-0 px-4 py-2 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary/90 disabled:bg-gray-400 flex items-center justify-center transition-colors"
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
                         <button 
                            onClick={handleClear} 
                            className="flex-shrink-0 w-10 h-10 p-0 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center justify-center" 
                            aria-label="Clear search"
                        >
                            <CloseIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                         </button>
                    )}
                </div>
                 {error && <p className="text-red-500 mt-2">{error}</p>}
            </div>

            {/* Circle Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayedCircles.map(circle => {
                    const { colorClasses, mockTags } = getCircleVisuals(circle.name);
                    // Mocking activity: if members > 4 or an ID ends in '0'
                    const isActive = circle.members.length > 4 || circle.id.endsWith('0'); 
                    
                    return (
                        <div
                            key={circle.id}
                            className={`
                                relative bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg 
                                transform transition-all duration-300 ease-in-out
                                hover:-translate-y-1 hover:shadow-2xl cursor-pointer
                                overflow-hidden border border-gray-100 dark:border-gray-700
                            `}
                            onClick={() => onSelectCircle(circle.id)}
                        >
                            {/* Color-Coded Left Accent Border */}
                            <div className={`absolute top-0 left-0 h-full w-1.5 ${colorClasses.border} rounded-l-xl`}></div>

                            <div className="flex flex-col h-full pl-1"> {/* Adjusted padding for border */}
                                {/* Header: Icon & Title */}
                                <div className="flex items-start mb-3">
                                    <div className={`p-3 rounded-xl mr-4 ${colorClasses.bg} flex-shrink-0`}>
                                       <CirclesIcon className={`w-6 h-6 ${colorClasses.text}`} />
                                    </div>
                                    <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1 leading-tight line-clamp-2">{circle.name}</h2>
                                </div>

                                {/* Tags Section */}
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {mockTags.slice(0, 3).map(tag => (
                                        <span 
                                            key={tag} 
                                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${colorClasses.bg} ${colorClasses.text} opacity-80`}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Description */}
                                <p className="text-gray-600 dark:text-gray-300 h-16 overflow-hidden text-ellipsis mb-4 flex-grow text-sm">
                                    {circle.description}
                                </p>

                                {/* Footer: Members & CTA */}
                                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex flex-col">
                                        <div className="flex items-center">
                                            <UserIcon className="w-4 h-4 text-gray-400 mr-1"/>
                                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                {circle.members.length} members
                                            </span>
                                        </div>
                                        {isActive && (
                                            <span className="mt-1 flex items-center text-xs font-bold text-teal-500 dark:text-teal-400">
                                                <span className="h-2 w-2 mr-1 bg-teal-500 rounded-full animate-pulse"></span>
                                                Active Now
                                            </span>
                                        )}
                                    </div>
                                    
                                    {/* Explicit CTA Button */}
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation(); // Prevent card's onClick from firing (redundant as parent handles it, but good practice if logic changes)
                                            onSelectCircle(circle.id);
                                        }}
                                        className="flex-shrink-0 px-3 py-1 text-sm bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary/90 transition-colors duration-200"
                                    >
                                        View Circle
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                })}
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