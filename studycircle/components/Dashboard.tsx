import React, { useState, useEffect } from 'react';
import type { User, Task, StudyCircle } from '../types';
import { geminiService } from '../services/geminiService';
import { circleService } from '../services/circleService';
import { SparklesIcon, CheckIcon } from './icons';

interface DashboardProps {
    user: User;
    tasks: Task[];
    onSelectCircle: (circleId: string) => void;
    onToggleTask: (taskId: string) => void;
}

const AISuggestion: React.FC<{ user: User; tasks: Task[]; circles: StudyCircle[] }> = ({ user, tasks, circles }) => {
    const [suggestion, setSuggestion] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSuggestion = async () => {
            try {
                setLoading(true);
                setError('');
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

    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 p-4 rounded-lg shadow-sm">
                <p>{error}</p>
            </div>
        );
    }
    
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-transparent hover:border-primary/50 transition-all">
            <div className="flex items-center mb-2">
                <SparklesIcon className="w-6 h-6 text-primary dark:text-mint-green mr-3" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Your AI Study Tip</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300">{suggestion}</p>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ user, tasks, onSelectCircle, onToggleTask }) => {
    const [userCircles, setUserCircles] = useState<StudyCircle[]>([]);
    
    useEffect(() => {
        const fetchCircles = async () => {
            const allCircles = await circleService.getCircles();
            const filtered = allCircles.filter(c => c.members.includes(user.id));
            setUserCircles(filtered);
        };
        fetchCircles();
    }, [user.id]);

    return (
        <div className="space-y-8 pb-20 md:pb-0">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {user.name.split(' ')[0]}!</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Ready to be productive today?</p>
            </div>

            <AISuggestion user={user} tasks={tasks} circles={userCircles} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Today's Tasks */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Today's Tasks</h3>
                    <ul className="space-y-3">
                        {tasks.length > 0 ? tasks.map(task => (
                            <li key={task.id} className="flex items-center">
                                <button onClick={() => onToggleTask(task.id)} className={`w-6 h-6 rounded-md border-2 flex-shrink-0 mr-4 flex items-center justify-center ${task.completed ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-600'}`}>
                                    {task.completed && <CheckIcon className="w-4 h-4 text-white" />}
                                </button>
                                <span className={`flex-1 ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>{task.title}</span>
                            </li>
                        )) : <p className="text-gray-500 dark:text-gray-400">No tasks for today. Add some!</p>}
                    </ul>
                </div>
                
                {/* Your Circles */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                     <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Your Circles</h3>
                     <div className="space-y-3">
                        {userCircles.length > 0 ? userCircles.slice(0, 3).map(circle => (
                            <button key={circle.id} onClick={() => onSelectCircle(circle.id)} className="w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <p className="font-semibold text-primary dark:text-mint-green">{circle.name}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{circle.description}</p>
                            </button>
                        )) : <p className="text-gray-500 dark:text-gray-400">You haven't joined any circles yet.</p>}
                     </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;