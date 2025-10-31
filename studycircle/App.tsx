import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import type { View, Task } from './types';
import { currentUser, mockTasks } from './constants';
import { isMockMode } from './services/geminiService';
import { presenceService } from './services/presenceService';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BottomNavBar from './components/BottomNavBar';
import ProfileModal from './components/ProfileModal';
import CommandPalette from './components/CommandPalette';

// Lazy load heavy components
const Dashboard = lazy(() => import('./components/Dashboard'));
const CirclesView = lazy(() => import('./components/CirclesView'));
const PomodoroTimer = lazy(() => import('./components/PomodoroTimer'));
const AIStudyBuddy = lazy(() => import('./components/AIStudyBuddy'));
const AIFlashcardGenerator = lazy(() => import('./components/AIFlashcardGenerator'));
const CircleChat = lazy(() => import('./components/CircleChat'));


const App: React.FC = () => {
    const [view, setView] = useState<View>('dashboard');
    const [activeCircleId, setActiveCircleId] = useState<string | null>(null);
    const [isProfileModalOpen, setProfileModalOpen] = useState(false);
    const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
    const [tasks, setTasks] = useState<Task[]>(mockTasks);
    
    // Ctrl+K to open Command Palette
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
                event.preventDefault();
                setCommandPaletteOpen(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Set user as online when the app loads and offline on close
    useEffect(() => {
        presenceService.updatePresence(currentUser.id, {
            name: currentUser.name,
            avatarUrl: currentUser.avatarUrl,
            isOnline: true,
        });

        const handleBeforeUnload = () => {
            presenceService.removePresence(currentUser.id);
        };
        
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            presenceService.removePresence(currentUser.id);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    const navigateTo = useCallback((newView: View) => {
        setView(newView);
        setActiveCircleId(null);
    }, []);
    
    const handleSelectCircle = useCallback((circleId: string) => {
        setActiveCircleId(circleId);
        // We don't change the main 'view' so the sidebar/bottomnav remains on 'circles'
    }, []);

    const handleBackToCircles = useCallback(() => {
        setActiveCircleId(null);
    }, []);

    const toggleTask = (taskId: string) => {
        setTasks(prevTasks =>
            prevTasks.map(task =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
            )
        );
    };

    const renderView = () => {
        if (activeCircleId) {
            return <CircleChat circleId={activeCircleId} onBack={handleBackToCircles} user={currentUser} />;
        }
        switch (view) {
            case 'dashboard':
                return <Dashboard 
                            user={currentUser} 
                            tasks={tasks} 
                            onSelectCircle={handleSelectCircle}
                            onToggleTask={toggleTask}
                        />;
            case 'circles':
                return <CirclesView onSelectCircle={handleSelectCircle} />;
            case 'pomodoro':
                return <PomodoroTimer />;
            case 'ai-buddy':
                return <AIStudyBuddy />;
            case 'flashcards':
                return <AIFlashcardGenerator />;
            default:
                return <Dashboard 
                            user={currentUser} 
                            tasks={tasks} 
                            onSelectCircle={handleSelectCircle}
                            onToggleTask={toggleTask}
                        />;
        }
    };
    
    const LoadingSpinner: React.FC = () => (
        <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="flex h-screen w-full font-sans bg-light-bg dark:bg-dark-bg">
            <Sidebar activeView={view} onNavigate={navigateTo} />
            <div className="flex flex-col flex-1 h-screen overflow-hidden">
                <Header 
                    user={currentUser}
                    onOpenProfile={() => setProfileModalOpen(true)}
                    onOpenCommandPalette={() => setCommandPaletteOpen(true)}
                />
                
                {isMockMode && (
                    <div className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 text-center p-2 text-sm">
                        AI features are in mock mode. No API calls are being made.
                    </div>
                )}

                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    <Suspense fallback={<LoadingSpinner />}>
                        {renderView()}
                    </Suspense>
                </main>

                <BottomNavBar activeView={view} onNavigate={navigateTo} />
            </div>

            <ProfileModal 
                isOpen={isProfileModalOpen} 
                onClose={() => setProfileModalOpen(false)}
                user={currentUser} 
            />
            <CommandPalette
                isOpen={isCommandPaletteOpen}
                onClose={() => setCommandPaletteOpen(false)}
                onNavigate={navigateTo}
            />
        </div>
    );
};

export default App;
