import React, { useState, useMemo } from 'react';
import type { StudyFlow, StudyFlowTask } from '../types';
import { DownloadIcon, ChevronDownIcon, ChevronUpIcon, CheckIcon, TimerIcon, CardsIcon } from './icons';

interface StudyFlowViewProps {
    flow: StudyFlow;
    onUpdate: (updatedFlow: StudyFlow) => void;
}

const DayCard: React.FC<{ day: number, tasks: StudyFlowTask[], onToggleTask: (taskId: string) => void }> = ({ day, tasks, onToggleTask }) => {
    const [isExpanded, setIsExpanded] = useState(day === 1); // Expand first day by default

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
            <button onClick={() => setIsExpanded(!isExpanded)} className="w-full flex justify-between items-center p-4 text-left">
                <h4 className="font-bold text-lg">Day {day}</h4>
                {isExpanded ? <ChevronUpIcon className="w-5 h-5" /> : <ChevronDownIcon className="w-5 h-5" />}
            </button>
            {isExpanded && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
                    {tasks.map(task => (
                        <div key={task.id} className="flex items-start gap-3">
                            <button onClick={() => onToggleTask(task.id)} className={`w-6 h-6 mt-1 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-colors ${task.isCompleted ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-600 hover:border-primary'}`}>
                                {task.isCompleted && <CheckIcon className="w-4 h-4 text-white" />}
                            </button>
                            <div className="flex-1">
                                <p className={`font-semibold ${task.isCompleted ? 'line-through text-gray-400' : ''}`}>{task.title}</p>
                                <p className={`text-sm text-gray-500 dark:text-gray-400 ${task.isCompleted ? 'line-through' : ''}`}>{task.description}</p>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    {task.pomodoroSessions > 0 && <span className="flex items-center"><TimerIcon className="w-4 h-4 mr-1" /> {task.pomodoroSessions} sessions</span>}
                                    {task.flashcardTopics.length > 0 && (
                                        <div className="flex items-center">
                                            <CardsIcon className="w-4 h-4 mr-1" />
                                            <span>{task.flashcardTopics.join(', ')}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

const StudyFlowView: React.FC<StudyFlowViewProps> = ({ flow, onUpdate }) => {
    const { completedTasks, totalTasks, progress } = useMemo(() => {
        const total = flow.tasks.length;
        if (total === 0) return { completedTasks: 0, totalTasks: 0, progress: 0 };
        const completed = flow.tasks.filter(t => t.isCompleted).length;
        return { completedTasks: completed, totalTasks: total, progress: Math.round((completed / total) * 100) };
    }, [flow]);

    const handleToggleTask = (taskId: string) => {
        const updatedTasks = flow.tasks.map(task => 
            task.id === taskId ? { ...task, isCompleted: !task.isCompleted } : task
        );
        onUpdate({ ...flow, tasks: updatedTasks });
    };

    const exportToMarkdown = () => {
        let markdown = `# ${flow.title}\n\n`;
        const tasksByDay = flow.tasks.reduce((acc, task) => {
            (acc[task.day] = acc[task.day] || []).push(task);
            return acc;
        }, {} as Record<number, StudyFlowTask[]>);

        for (const day in tasksByDay) {
            markdown += `## Day ${day}\n\n`;
            tasksByDay[day].forEach(task => {
                markdown += `- [ ] **${task.title}**: ${task.description}\n`;
                if(task.pomodoroSessions > 0) markdown += `  - *Pomodoro Sessions: ${task.pomodoroSessions}*\n`
                if(task.flashcardTopics.length > 0) markdown += `  - *Flashcard Topics: ${task.flashcardTopics.join(', ')}*\n`
            });
            markdown += "\n";
        }
        
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${flow.title.replace(/\s+/g, '-')}-study-plan.md`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const groupedTasks = useMemo(() => {
        return flow.tasks.reduce((acc, task) => {
            (acc[task.day] = acc[task.day] || []).push(task);
            return acc;
        }, {} as Record<number, StudyFlowTask[]>);
    }, [flow.tasks]);

    return (
        <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-xl font-bold">{flow.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Generated on {new Date(flow.createdAt).toLocaleDateString()}
                    </p>
                </div>
                <button onClick={exportToMarkdown} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600">
                    <DownloadIcon className="w-4 h-4" /> Export
                </button>
            </div>

            <div>
                <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">Overall Progress</span>
                    <span className="text-sm font-bold text-primary dark:text-mint-green">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div className="bg-primary dark:bg-mint-green h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="text-xs text-right mt-1 text-gray-500">{completedTasks} / {totalTasks} tasks completed</p>
            </div>
            
            <div className="mt-6 space-y-4">
                {Object.keys(groupedTasks).map(day => (
                    <DayCard 
                        key={day} 
                        day={Number(day)} 
                        tasks={groupedTasks[Number(day)]}
                        onToggleTask={handleToggleTask}
                    />
                ))}
            </div>
        </div>
    );
};

export default StudyFlowView;