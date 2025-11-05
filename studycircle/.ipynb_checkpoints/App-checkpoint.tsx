import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import type { View, Task } from './types'; // Assuming View and Task are defined here
import { currentUser, mockTasks } from './constants'; // Assuming these are defined here
import { isMockMode } from './services/geminiService'; // Assuming this is defined
import { presenceService } from './services/presenceService'; // Assuming this is defined

import NavigationBar from './components/NavigationBar';
import BottomNavBar from './components/BottomNavBar';
import ProfileModal from './components/ProfileModal';
import CommandPalette from './components/CommandPalette';
import AnimatedViewWrapper from './components/AnimatedViewWrapper'; // Import the new component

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

    // Presence service logic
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

   // In App.tsx

// ... (inside the App component)

    return (
        // The outer container is a flex column
        <div className="min-h-screen bg-light-bg dark:bg-dark-bg flex flex-col relative">
            
            {/* 1. Desktop Navigation Bar (Fixed Top) */}
            <NavigationBar activeView={view} onNavigate={navigateTo} />
            
            {/* 2. Main Content Wrapper: The scrollable area */}
            <div className="
                flex-1 overflow-auto max-w-7xl mx-auto w-full
                
                // MOBILE PADDING: pt-8 to clear the top edge, pb-20 to clear the bottom bar
                px-4 pt-8 pb-20
                
                // DESKTOP PADDING (md+):
                // md:pt-20 to clear the top bar, md:pb-8 for normal bottom padding
                // md:px-8 for desktop horizontal spacing
                md:pt-20 md:pb-8 md:px-8
            ">
                {isMockMode && (
                    <div className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 text-center p-2 text-sm rounded-lg mb-4">
                        AI features are in mock mode. No API calls are being made.
                    </div>
                )}

                {/* The main content area */}
                <main> 
                    <Suspense fallback={<LoadingSpinner />}>
                        {/* <AnimatedViewWrapper viewKey={activeCircleId || view}> */}
                          {renderView()}
                        {/* </AnimatedViewWrapper> */}
                    </Suspense>
                </main>
            </div>

            {/* 3. Mobile Navigation Bar (Fixed Bottom) */}
            <BottomNavBar activeView={view} onNavigate={navigateTo} />
        </div>
    );
};
export default App;