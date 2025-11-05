import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { StudyFlow, StudyFlowTask } from '../types';
import {
  Download as DownloadIcon,
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  Check as CheckIcon,
  Timer as TimerIcon,
  CreditCard as CardsIcon,
  Plus as PlusIcon,
  Bot as RobotIcon,
  Trash2 as TrashIcon,
} from "lucide-react";

import AnimatedViewWrapper from './AnimatedViewWrapper';
import { geminiService } from '/workspaces/SOMETHING1/studycircle/services/geminiService.ts';

// --- TaskEditForm Component ---
interface TaskEditFormProps {
    task: StudyFlowTask;
    onSave: (updatedTask: Partial<StudyFlowTask>) => void;
    onCancel: () => void;
}

const TaskEditForm: React.FC<TaskEditFormProps> = ({ task, onSave, onCancel }) => {
    const [editedTitle, setEditedTitle] = useState(task.title || '');
    const [editedDescription, setEditedDescription] = useState(task.description || '');
    const [editedPomodoroSessions, setEditedPomodoroSessions] = useState<number>(task.pomodoroSessions || 0);
    const [editedFlashcardTopics, setEditedFlashcardTopics] = useState<string>((task.flashcardTopics || []).join(', '));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            title: editedTitle,
            description: editedDescription,
            pomodoroSessions: Number(editedPomodoroSessions) || 0,
            flashcardTopics: editedFlashcardTopics.split(',').map(s => s.trim()).filter(Boolean),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="flex-1 space-y-2 p-2 bg-gray-700 rounded-lg shadow-inner">
            <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                placeholder="Task Title"
                className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm text-gray-100 focus:ring-primary focus:border-primary"
                required
            />
            <textarea
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                placeholder="Task Description"
                rows={2}
                className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm text-gray-100 focus:ring-primary focus:border-primary"
            />
            <div className="flex items-center gap-2">
                <TimerIcon className="w-4 h-4 text-primary dark:text-mint-green" />
                <input
                    type="number"
                    value={editedPomodoroSessions}
                    onChange={(e) => setEditedPomodoroSessions(parseInt(e.target.value || '0') || 0)}
                    min={0}
                    placeholder="Pomodoro sessions"
                    className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-md text-sm text-gray-100 focus:ring-primary focus:border-primary"
                />
            </div>
            <div className="flex items-center gap-2">
                <CardsIcon className="w-4 h-4 text-primary dark:text-mint-green" />
                <input
                    type="text"
                    value={editedFlashcardTopics}
                    onChange={(e) => setEditedFlashcardTopics(e.target.value)}
                    placeholder="Flashcard topics (comma-separated)" // Corrected this line
                    className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-md text-sm text-gray-100 focus:ring-primary focus:border-primary"
                />
            </div>
            <div className="flex justify-end gap-2 mt-3">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-3 py-1 text-sm bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
                >
                    Save
                </button>
            </div>
        </form>
    );
};

// --- DayCard Component (supports editing when isDraft is true) ---
interface DayCardProps {
    day: number;
    tasks: StudyFlowTask[];
    onToggleTask: (taskId: string) => void;
    isDraft: boolean;
    onAddTask: (day: number, initialData?: Partial<StudyFlowTask>) => void;
    onEditTask: (taskId: string, updatedTask: Partial<StudyFlowTask>) => void;
    onDeleteTask: (taskId: string) => void;
}

const DayCard: React.FC<DayCardProps> = ({ day, tasks, onToggleTask, isDraft, onAddTask, onEditTask, onDeleteTask }) => {
    const [isExpanded, setIsExpanded] = useState(day === 1 || (tasks && tasks.length > 0));
    const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
    const [newTaskTitle, setNewTaskTitle] = useState<string>('');

    const handleNewTaskAdd = () => {
        if (newTaskTitle.trim()) {
            onAddTask(day, { title: newTaskTitle.trim() });
            setNewTaskTitle('');
            setIsExpanded(true);
        }
    };

    return (
        <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex justify-between items-center p-5 text-left transition-colors hover:bg-gray-700"
                aria-expanded={isExpanded}
                aria-controls={`day-${day}-tasks`}
            >
                <h4 className="font-bold text-xl text-gray-100">Day {day}</h4>
                {isExpanded ? <ChevronUpIcon className="w-6 h-6 text-primary dark:text-mint-green" /> : <ChevronDownIcon className="w-6 h-6 text-gray-400" />}
            </button>
            {isExpanded && (
                <div id={`day-${day}-tasks`} className="p-5 border-t border-gray-700 space-y-4">
                    {(!tasks || tasks.length === 0) && !isDraft && (
                        <p className="text-gray-400 italic">No tasks for this day.</p>
                    )}
                    {(tasks || []).map(task => (
                        <div key={task.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-700 transition-colors relative">
                            {editingTaskId === task.id ? (
                                <TaskEditForm
                                    task={task}
                                    onSave={(updatedTask) => { onEditTask(task.id, updatedTask); setEditingTaskId(null); }}
                                    onCancel={() => setEditingTaskId(null)}
                                />
                            ) : (
                                <>
                                    <button
                                        onClick={() => onToggleTask(task.id)}
                                        aria-pressed={task.isCompleted}
                                        className={`w-7 h-7 mt-1 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${task.isCompleted ? 'bg-primary border-primary dark:bg-mint-green dark:border-mint-green' : 'border-gray-500 hover:border-primary dark:hover:border-mint-green'}`}>
                                        {task.isCompleted && <CheckIcon className="w-5 h-5 text-white" />}
                                    </button>
                                    <div className="flex-1">
                                        <p className={`font-semibold text-gray-100 ${task.isCompleted ? 'line-through text-gray-400' : ''}`}>
                                            {task.title || 'Untitled Task'}
                                        </p>
                                        <p className={`text-sm text-gray-400 ${task.isCompleted ? 'line-through' : ''}`}>
                                            {task.description || 'No description'}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-3 text-xs text-gray-400">
                                            {task.pomodoroSessions > 0 && <span className="flex items-center"><TimerIcon className="w-4 h-4 mr-1 text-primary dark:text-mint-green" /> {task.pomodoroSessions} session{task.pomodoroSessions > 1 ? 's' : ''}</span>}
                                            {task.flashcardTopics && task.flashcardTopics.length > 0 && (
                                                <div className="flex items-center">
                                                    <CardsIcon className="w-4 h-4 mr-1 text-primary dark:text-mint-green" />
                                                    <span>{task.flashcardTopics.join(', ')}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    {isDraft && (
                                        <div className="flex gap-2 ml-auto">
                                            <button
                                                onClick={() => setEditingTaskId(task.id)}
                                                className="p-1 rounded-full text-gray-400 hover:text-blue-400 hover:bg-gray-700 transition-colors"
                                                aria-label={`Edit ${task.title}`}
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                            </button>
                                            <button
                                                onClick={() => onDeleteTask(task.id)}
                                                className="p-1 rounded-full text-gray-400 hover:text-red-400 hover:bg-gray-700 transition-colors"
                                                aria-label={`Delete ${task.title}`}
                                            >
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                    {isDraft && (
                        <div className="p-3 bg-gray-700 rounded-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <input
                                type="text"
                                placeholder="New task title"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                className="flex-1 p-2 bg-gray-600 border border-gray-500 rounded-md text-sm focus:ring-primary focus:border-primary"
                                onKeyPress={(e) => { if (e.key === 'Enter') handleNewTaskAdd(); }}
                            />
                            <button
                                onClick={handleNewTaskAdd}
                                className="flex-shrink-0 flex items-center justify-center gap-1 px-3 py-2 text-sm bg-primary hover:bg-primary-dark dark:bg-mint-green dark:hover:bg-mint-green-dark text-white font-semibold rounded-md transition-colors"
                                disabled={!newTaskTitle.trim()}
                            >
                                <PlusIcon className="w-4 h-4" /> Add Task
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- StudyFlowDetailsView (handles edit mode when flow.status === 'draft') ---
interface StudyFlowDetailsViewProps {
    flow: StudyFlow;
    onUpdate: (updatedFlow: StudyFlow) => void;
    onFinalize: (flowId: string) => void;
}

const StudyFlowDetailsView: React.FC<StudyFlowDetailsViewProps> = ({ flow, onUpdate, onFinalize }) => {
    const tasks = Array.isArray(flow.tasks) ? flow.tasks : [];
    const createdAt = flow.createdAt ? new Date(flow.createdAt) : new Date();

    const [editableTitle, setEditableTitle] = useState(flow.title || 'Untitled Study Flow');
    const isDraft = flow.status === 'draft';

    useEffect(() => {
        setEditableTitle(flow.title || 'Untitled Study Flow');
    }, [flow.title]);

    const { completedTasks, totalTasks, progress } = useMemo(() => {
        const total = tasks.length;
        if (total === 0) return { completedTasks: 0, totalTasks: 0, progress: 0 };
        const completed = tasks.filter(t => t.isCompleted).length;
        return { completedTasks: completed, totalTasks: total, progress: Math.round((completed / total) * 100) };
    }, [tasks]);

    const handleToggleTask = useCallback((taskId: string) => {
        const updatedTasks = tasks.map(task => task.id === taskId ? { ...task, isCompleted: !task.isCompleted } : task);
        onUpdate({ ...flow, tasks: updatedTasks });
    }, [flow, tasks, onUpdate]);

    const exportToMarkdown = useCallback(() => {
        let markdown = `# ${flow.title || 'Untitled Study Flow'}\n\n`;
        const tasksByDay = tasks.reduce((acc, task) => { (acc[task.day] = acc[task.day] || []).push(task); return acc; }, {} as Record<number, StudyFlowTask[]>);
        for (const day of Object.keys(tasksByDay).sort((a, b) => Number(a) - Number(b))) {
            markdown += `## Day ${day}\n\n`;
            tasksByDay[Number(day)].forEach(task => {
                const checkbox = task.isCompleted ? '[x]' : '[ ]';
                markdown += `- ${checkbox} **${task.title || 'Untitled Task'}**: ${task.description || 'No description'}\n`;
                if (task.pomodoroSessions > 0) markdown += `  - *Pomodoro Sessions: ${task.pomodoroSessions}*\n`;
                if (task.flashcardTopics && task.flashcardTopics.length > 0) markdown += `  - *Flashcard Topics: ${task.flashcardTopics.join(', ')}*\n`;
            });
            markdown += '\n';
        }
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(flow.title || 'study-flow').replace(/\s+/g, '-')}-study-plan.md`;
        a.click();
        URL.revokeObjectURL(url);
    }, [flow.title, tasks]);

    const handleFlowTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => setEditableTitle(e.target.value);
    const handleFlowTitleBlur = () => {
        if (editableTitle.trim() !== (flow.title || 'Untitled Study Flow')) {
            onUpdate({ ...flow, title: editableTitle.trim() });
        }
    };

    const handleAddTask = useCallback((day: number, initialData?: Partial<StudyFlowTask>) => {
        const id = `task-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        const newTask: StudyFlowTask = {
            id,
            day,
            title: initialData?.title || 'New Task',
            description: initialData?.description || '',
            isCompleted: false,
            pomodoroSessions: initialData?.pomodoroSessions || 0,
            flashcardTopics: initialData?.flashcardTopics || [],
        };
        onUpdate({ ...flow, tasks: [...flow.tasks, newTask] });
    }, [flow, onUpdate]);

    const handleEditTask = useCallback((taskId: string, updatedTaskData: Partial<StudyFlowTask>) => {
        const updatedTasks = flow.tasks.map(task => task.id === taskId ? { ...task, ...updatedTaskData } : task);
        onUpdate({ ...flow, tasks: updatedTasks });
    }, [flow, onUpdate]);

    const handleDeleteTask = useCallback((taskId: string) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        const updatedTasks = flow.tasks.filter(task => task.id !== taskId);
        onUpdate({ ...flow, tasks: updatedTasks });
    }, [flow, onUpdate]);

    const groupedTasks = useMemo(() => tasks.reduce((acc, task) => { (acc[task.day] = acc[task.day] || []).push(task); return acc; }, {} as Record<number, StudyFlowTask[]>), [tasks]);

    const allDays = useMemo(() => {
        const maxDay = tasks.length > 0 ? Math.max(...tasks.map(t => t.day)) : 0;
        const daysToRender: number[] = [];
        const last = Math.max(1, maxDay || 1);
        for (let i = 1; i <= last; i++) daysToRender.push(i);
        if (isDraft && maxDay > 0 && tasks.filter(t => t.day === maxDay).length > 0) {
            daysToRender.push(maxDay + 1);
        }
        return daysToRender.sort((a,b) => a - b);
    }, [tasks, isDraft]);

    return (
        <AnimatedViewWrapper viewKey={flow.id}>
            <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <div className="flex justify-between items-start mb-5">
                    <div>
                        {isDraft ? (
                            <input
                                type="text"
                                value={editableTitle}
                                onChange={handleFlowTitleChange}
                                onBlur={handleFlowTitleBlur}
                                className="text-2xl font-extrabold text-gray-100 bg-gray-700 p-2 rounded-md border border-gray-600 focus:ring-primary focus:border-primary"
                            />
                        ) : (
                            <h3 className="text-2xl font-extrabold text-gray-100">{flow.title || 'Untitled Study Flow'}</h3>
                        )}
                        <p className="text-sm text-gray-400 mt-1">Generated on {createdAt.toLocaleDateString()}</p>
                        {isDraft && (
                            <span className="mt-2 inline-block px-3 py-1 text-sm bg-yellow-500/20 text-yellow-300 rounded-full font-medium">Draft - Edit tasks below</span>
                        )}
                    </div>
                    <div className="flex items-center gap-4">
                        {isDraft && (
                            <button
                                onClick={() => onFinalize(flow.id)}
                                className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
                                aria-label="Finalize Study Plan"
                            >
                                <CheckIcon className="w-4 h-4" /> Finalize
                            </button>
                        )}
                        <button
                            onClick={exportToMarkdown}
                            className="flex items-center gap-2 px-4 py-2 text-sm bg-primary/20 text-primary dark:bg-mint-green/20 dark:text-mint-green rounded-lg hover:bg-primary/30 dark:hover:bg-mint-green/30 transition-colors"
                            aria-label="Export study plan to Markdown"
                        >
                            <DownloadIcon className="w-4 h-4" /> Export
                        </button>
                        {isDraft && (
                            <button
                                onClick={() => handleAddTask(Math.max(1, ...allDays))}
                                className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                                aria-label="Add Task"
                            >
                                <PlusIcon className="w-4 h-4" /> Add Task
                            </button>
                        )}
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-base font-medium text-gray-100">Overall Progress</span>
                        <span className="text-base font-bold text-primary dark:text-mint-green">{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3">
                        <div className="bg-primary dark:bg-mint-green h-3 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="text-xs text-right mt-1 text-gray-500">{completedTasks} / {totalTasks} tasks completed</p>
                </div>

                <div className="mt-6 space-y-4">
                    {allDays.map(day => (
                        <DayCard
                            key={day}
                            day={Number(day)}
                            tasks={groupedTasks[Number(day)] || []}
                            onToggleTask={handleToggleTask}
                            isDraft={isDraft}
                            onAddTask={handleAddTask}
                            onEditTask={handleEditTask}
                            onDeleteTask={handleDeleteTask}
                        />
                    ))}
                </div>
            </div>
        </AnimatedViewWrapper>
    );
};

// --- StudyFlowView (container) ---
const StudyFlowView: React.FC = () => {
    const [allStudyFlows, setAllStudyFlows] = useState<StudyFlow[]>(() => {
        const savedFlows = localStorage.getItem('studyFlows');
        return savedFlows ? JSON.parse(savedFlows) : [];
    });
    const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiNumDays, setAiNumDays] = useState<number>(7);
    const [aiError, setAiError] = useState<string | null>(null);
    const [aiInstructionMessage, setAiInstructionMessage] = useState<string | null>(null);

    useEffect(() => {
        localStorage.setItem('studyFlows', JSON.stringify(allStudyFlows));
        if (!selectedFlowId && allStudyFlows.length > 0) {
            const mostRecentFlow = allStudyFlows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
            setSelectedFlowId(mostRecentFlow.id);
        } else if (selectedFlowId && !allStudyFlows.some(flow => flow.id === selectedFlowId)) {
            setSelectedFlowId(null);
        }
    }, [allStudyFlows, selectedFlowId]);

    const selectedFlow = useMemo(() => allStudyFlows.find(flow => flow.id === selectedFlowId), [allStudyFlows, selectedFlowId]);

    const handleCreateNewFlow = () => {
        const newFlow: StudyFlow = {
            id: `manual-flow-${Date.now()}`,
            title: 'New Custom Study Flow',
            createdAt: new Date().toISOString(),
            tasks: [],
            isAIGenerated: false,
            status: 'draft',
        };
        setAllStudyFlows(prev => [...prev, newFlow]);
        setSelectedFlowId(newFlow.id);
        setAiPrompt('');
        setAiError(null);
        setAiInstructionMessage(null);
    };

    const handleGenerateAIStudyFlow = async () => {
        if (!aiPrompt.trim()) { setAiError('Please enter a topic for the AI to generate a study flow.'); setAiInstructionMessage(null); return; }
        if (aiNumDays <= 0 || aiNumDays > 30 || isNaN(aiNumDays)) { setAiError('Please enter a valid number of days between 1 and 30.'); setAiInstructionMessage(null); return; }
        setIsGeneratingAI(true); setAiError(null); setAiInstructionMessage(null);
        try {
            const flow = await geminiService.generateStudyFlow(aiPrompt, { durationDays: aiNumDays });
            setAllStudyFlows(prev => [...prev, { ...flow, isAIGenerated: true, status: 'draft' }]);
            setSelectedFlowId(flow.id);
            setAiPrompt('');
        } catch (error: any) {
            console.error('Error generating AI study flow:', error);
            setAiError(error?.message || 'Failed to generate AI study flow. Please try again.');
        } finally { setIsGeneratingAI(false); }
    };

    const handleDeleteFlow = (id: string) => {
        if (window.confirm('Are you sure you want to delete this study flow?')) {
            setAllStudyFlows(prev => prev.filter(flow => flow.id !== id));
            if (selectedFlowId === id) setSelectedFlowId(null);
        }
    };

    const handleUpdateFlow = useCallback((updatedFlow: StudyFlow) => {
        setAllStudyFlows(prev => prev.map(flow => (flow.id === updatedFlow.id ? updatedFlow : flow)));
    }, []);

    const handleFinalizeFlow = useCallback((flowId: string) => {
        setAllStudyFlows(prev => prev.map(flow => (flow.id === flowId ? { ...flow, status: 'final' } : flow)));
    }, []);

    return (
        <div className="flex h-screen bg-gray-900 text-gray-100">
            <div className="w-64 bg-gray-800 p-6 shadow-xl flex flex-col">
                <h2 className="text-3xl font-extrabold mb-8 text-primary dark:text-mint-green">StudyCircle</h2>
                <div className="mb-8">
                    <p className="text-gray-400 text-sm mb-2">Create New:</p>
                    <button onClick={handleCreateNewFlow} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors mb-2">
                        <PlusIcon className="w-5 h-5" /> Make Your Own
                    </button>
                    <div className="relative">
                        <input type="text" value={aiPrompt} onChange={(e) => { setAiPrompt(e.target.value); setAiError(null); setAiInstructionMessage(null); }} placeholder="e.g., 'Quantum Physics Basics'" className={`w-full p-2 bg-gray-700 border rounded-md text-sm mb-2 focus:ring-primary focus:border-primary ${aiError ? 'border-red-500' : 'border-gray-600'}`} disabled={isGeneratingAI} aria-label="AI study flow topic prompt" />
                        <input type="number" value={aiNumDays} onChange={(e) => { const val = parseInt(e.target.value); setAiNumDays(isNaN(val) ? 0 : val); setAiError(null); setAiInstructionMessage(null); }} placeholder="Number of days (e.g., 7)" min="1" max="30" className={`w-full p-2 bg-gray-700 border rounded-md text-sm mb-2 focus:ring-primary focus:border-primary ${aiError ? 'border-red-500' : 'border-gray-600'}`} disabled={isGeneratingAI} aria-label="Number of days for AI study flow" />
                        {aiError && <p className="text-red-400 text-xs mb-2">{aiError}</p>}
                        {aiInstructionMessage && <p className="text-blue-400 text-xs mb-2">{aiInstructionMessage}</p>}
                        <button onClick={handleGenerateAIStudyFlow} className={`w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors ${isGeneratingAI ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isGeneratingAI} aria-busy={isGeneratingAI}>
                            {isGeneratingAI ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Generating...
                                </>
                            ) : (
                                <><RobotIcon className="w-5 h-5" /> Generate with AI</>
                            )}
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    <h3 className="text-lg font-semibold mb-4 text-gray-300">Your Study Flows</h3>
                    <ul className="space-y-3">
                        {allStudyFlows.length === 0 && <p className="text-gray-500 text-sm italic">No study flows yet.</p>}
                        {allStudyFlows.map(flow => (
                            <li key={flow.id} className={`flex justify-between items-center p-3 rounded-lg cursor-pointer transition-colors ${selectedFlowId === flow.id ? 'bg-primary/20 text-primary dark:bg-mint-green/20 dark:text-mint-green' : 'hover:bg-gray-700 bg-gray-700/50'}`} onClick={() => setSelectedFlowId(flow.id)}>
                                <span className="font-medium text-sm flex-1 truncate">{flow.title}</span>
                                {flow.status === 'draft' && <span className="ml-2 text-xs px-2 py-1 bg-yellow-500/20 text-yellow-300 rounded-full flex-shrink-0">Draft</span>}
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteFlow(flow.id); }} className="ml-3 p-1 rounded-full text-gray-400 hover:text-red-400 hover:bg-gray-700 transition-colors flex-shrink-0" aria-label={`Delete ${flow.title}`}>
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="flex-1 p-8 overflow-y-auto">
                {selectedFlow ? (
                    <StudyFlowDetailsView flow={selectedFlow} onUpdate={handleUpdateFlow} onFinalize={handleFinalizeFlow} />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 text-lg">
                        <p>Get started by creating a new study flow!</p>
                        <p className="mt-2">You can <button onClick={handleCreateNewFlow} className="text-blue-400 hover:underline">make your own</button> or <button onClick={() => setAiInstructionMessage("Enter a topic and number of days in the 'Generate with AI' fields in the sidebar.")} className="text-purple-400 hover:underline ml-1">generate with AI</button>.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudyFlowView;