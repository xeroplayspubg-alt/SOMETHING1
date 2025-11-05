import React, { lazy, Suspense } from 'react';
import { ChatIcon, NotesIcon, MediaIcon, ScreenShareIcon } from './icons';

const CircleFocusStats = lazy(() => import('./CircleFocusStats'));
const ActiveMembers = lazy(() => import('./ActiveMembers'));

type CircleView = 'chat' | 'notes' | 'media' | 'screenshare' | 'quiz-battle';

interface CircleSidebarProps {
    activeView: CircleView;
    onSetView: (view: CircleView) => void;
    circleMembers: string[];
}

const navItems = [
    { view: 'chat', label: 'Chat', icon: ChatIcon },
    { view: 'notes', label: 'Notes Board', icon: NotesIcon },
    { view: 'media', label: 'Media', icon: MediaIcon },
    { view: 'screenshare', label: 'Screen Share', icon: ScreenShareIcon },
] as const;


const CircleSidebar: React.FC<CircleSidebarProps> = ({ activeView, onSetView, circleMembers }) => {
    return (
        // Applied fix: Increased padding to p-6 and added vertical spacing (space-y-6)
        <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-6 space-y-6">
            <Suspense fallback={<div className="h-24 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl"></div>}>
                <CircleFocusStats />
            </Suspense>
            <nav className="space-y-1">
                 {navItems.map(item => (
                    <button
                        key={item.view}
                        onClick={() => onSetView(item.view)}
                        className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
                            activeView === item.view
                                ? 'bg-primary/10 text-primary dark:bg-mint-green/20 dark:text-mint-green'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                    >
                        <item.icon className="w-5 h-5 mr-3" />
                        <span>{item.label}</span>
                    </button>
                 ))}
            </nav>
            <Suspense fallback={<div className="flex-1 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl mt-6"></div>}>
                <ActiveMembers circleMembers={circleMembers} />
            </Suspense>
        </aside>
    );
};

export default CircleSidebar;