import React, { useState, useEffect } from 'react';
import type { User, Task, StudyCircle } from '../types';
// geminiService removed from here; AISuggestion handles its own calls
import { circleService } from '../services/circleService';
import { CheckIcon, MachineLearningIcon, QuantumIcon, CalculusIcon, ThreeDotsIcon } from './icons'; // Import specific icons

// Import separated components
import AISuggestion from './AISuggestion';
import QuickActions from './QuickActions';
import ProgressOverviewCard from './ProgressOverviewCard';

interface DashboardProps {
    user: User;
    tasks: Task[];
    onSelectCircle: (circleId: string) => void;
    onToggleTask: (taskId: string) => void;
    onAddTask: () => void; // New prop for QuickActions
    onStartPomodoro: () => void; // New prop for QuickActions
}

const Dashboard: React.FC<DashboardProps> = ({ user, tasks, onSelectCircle, onToggleTask, onAddTask, onStartPomodoro }) => {
    const [userCircles, setUserCircles] = useState<StudyCircle[]>([]);

    useEffect(() => {
        const fetchCircles = async () => {
            const allCircles = await circleService.getCircles();
            const filtered = allCircles.filter(c => c.members.includes(user.id));
            setUserCircles(filtered);
        };
        fetchCircles();
    }, [user.id]);

    // Dummy data for ProgressOverviewCard - replace with actual data from your state/backend
    const totalTasksForProgress = tasks.length;
    const completedTasksForProgress = tasks.filter(task => task.completed).length;
    const dummyHoursLogged = 12; // Placeholder
    const dummyUpcomingDeadlines = 2; // Placeholder

    // Function to get appropriate icon for a circle (you'd have more sophisticated logic)
    const getCircleIcon = (circleName: string) => {
        if (circleName.toLowerCase().includes('machine learning')) return <MachineLearningIcon className="w-6 h-6" />;
        if (circleName.toLowerCase().includes('quantum')) return <QuantumIcon className="w-6 h-6" />;
        if (circleName.toLowerCase().includes('calculus')) return <CalculusIcon className="w-6 h-6" />;
        return <span className="w-6 h-6 flex items-center justify-center text-gray-500 dark:text-gray-400 text-lg font-bold">{circleName.charAt(0)}</span>; // Fallback to first letter
    };

    return (
        <div className="space-y-8 pb-20 md:pb-0 px-4 sm:px-6 lg:px-8"> {/* Added horizontal padding */}
            {/* Header and Quick Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {user.name.split(' ')[0]}!</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Ready to be productive today?</p>
                </div>
                <QuickActions
                    onAddTask={onAddTask}
                    onStartPomodoro={onStartPomodoro}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch"> {/* Use items-stretch to make cards same height */}
                {/* AI Suggestion - Takes more space on larger screens */}
                <div className="lg:col-span-2">
                    <AISuggestion user={user} tasks={tasks} circles={userCircles} />
                </div>

                {/* Progress Overview Card */}
                <div>
                    <ProgressOverviewCard
                        totalTasks={totalTasksForProgress}
                        totalTasksCompleted={completedTasksForProgress}
                        hoursLoggedThisWeek={dummyHoursLogged}
                        upcomingDeadlines={dummyUpcomingDeadlines}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                {/* Today's Tasks */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Today's Tasks</h3>
                        {tasks.length > 0 && (
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                {tasks.filter(t => t.completed).length}/{tasks.length} tasks completed
                            </span>
                        )}
                    </div>

                    <ul className="space-y-3">
                        {tasks.length > 0 ? tasks.map(task => (
                            <li key={task.id} className="flex items-center group">
                                <button
                                    onClick={() => onToggleTask(task.id)}
                                    className={`w-6 h-6 rounded-md border-2 flex-shrink-0 mr-4 flex items-center justify-center
                                                ${task.completed ? 'bg-primary border-primary dark:bg-mint-green dark:border-mint-green' : 'border-gray-300 dark:border-gray-600 group-hover:border-primary dark:group-hover:border-mint-green'}
                                                transition-colors duration-200`}
                                >
                                    {task.completed && <CheckIcon className="w-4 h-4 text-white" />}
                                </button>
                                <span className={`flex-1 ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>{task.title}</span>
                            </li>
                        )) : <p className="text-gray-500 dark:text-gray-400">No tasks for today. Add some!</p>}
                    </ul>
                </div>

                {/* Your Circles */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Your Circles</h3>
                        <button className="text-sm text-primary dark:text-mint-green hover:underline font-medium">View All Circles</button>
                    </div>
                    <div className="space-y-3">
                        {userCircles.length > 0 ? userCircles.slice(0, 3).map(circle => (
                            <button
                                key={circle.id}
                                onClick={() => onSelectCircle(circle.id)}
                                className="w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 flex items-center justify-between"
                            >
                                <div className="flex items-center">
                                    {/* Circle Icon */}
                                    <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-900/40 flex items-center justify-center mr-3 text-blue-600 dark:text-blue-300 flex-shrink-0">
                                        {getCircleIcon(circle.name)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-white">{circle.name}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[200px]">{circle.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2 flex-shrink-0">
                                    {/* Example of a 'New' badge - replace with actual logic for unread messages */}
                                    {circle.id === 'circle-1' && ( // Dynamic condition needed
                                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">3 New!</span>
                                    )}
                                    <ThreeDotsIcon className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                </div>
                            </button>
                        )) : <p className="text-gray-500 dark:text-gray-400">You haven't joined any circles yet.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;