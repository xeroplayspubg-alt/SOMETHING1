import React from 'react';
import type { StudyCircle } from '../types';
import { BackIcon, ChatIcon, NotesIcon, MediaIcon, ScreenShareIcon, TrophyIcon } from './icons';

interface CircleTopBarProps {
    circle: StudyCircle;
    onBack: () => void;
    // New props for mobile navigation
    activeView: 'chat' | 'notes' | 'media' | 'screenshare' | 'quiz-battle';
    onSetView: (view: 'chat' | 'notes' | 'media' | 'screenshare' | 'quiz-battle') => void;
}

// Full list of nav items to display on the mobile top bar
const navItems = [
    { view: 'chat', label: 'Chat', icon: ChatIcon },
    { view: 'notes', label: 'Notes', icon: NotesIcon },
    { view: 'media', label: 'Media', icon: MediaIcon },
    { view: 'screenshare', label: 'Share', icon: ScreenShareIcon },
    { view: 'quiz-battle', label: 'Quiz', icon: TrophyIcon },
] as const;


const CircleTopBar: React.FC<CircleTopBarProps> = ({ circle, onBack, activeView, onSetView }) => {
    return (
        <div className="flex flex-col flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            {/* Top Row: Title and Members */}
            <div className="h-16 flex items-center justify-between px-4 md:px-6">
                <div className="flex items-center">
                    <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden mr-2">
                        <BackIcon className="w-6 h-6" />
                    </button>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{circle.name}</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{circle.members.length} members</p>
                    </div>
                </div>
                <div className="flex items-center -space-x-2 mr-4">
                    {circle.members.slice(0, 4).map(memberId => (
                         <img 
                            key={memberId}
                            className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800 shadow-sm"
                            src={`https://picsum.photos/seed/${memberId}/100/100`}
                            alt={`Member ${memberId}`}
                         />
                    ))}
                    {circle.members.length > 4 && (
                        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-semibold border-2 border-white dark:border-gray-800 shadow-sm">
                            +{circle.members.length - 4}
                        </div>
                    )}
                </div>
            </div>
            
            {/* NEW: Mobile Navigation Tabs (Hidden on MD screens) */}
            <div className="md:hidden flex-shrink-0 px-4 pb-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
                <nav className="inline-flex space-x-2">
                    {navItems.map(item => (
                        <button
                            key={item.view}
                            onClick={() => onSetView(item.view)}
                            className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-full transition-colors duration-150 ${
                                activeView === item.view
                                    ? 'bg-primary text-white shadow-md'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                            }`}
                        >
                            <item.icon className="w-4 h-4 mr-1.5" />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
};

export default CircleTopBar;