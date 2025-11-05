import React from 'react';
import { PlusCircleIcon, ClockIcon } from './icons';

interface QuickActionsProps {
    onAddTask: () => void;
    onStartPomodoro: () => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onAddTask, onStartPomodoro }) => {
    return (
        <div className="flex items-center space-x-3">
            <button
                onClick={onAddTask}
                className="flex items-center px-4 py-2 bg-primary text-white rounded-full shadow-md hover:bg-primary/90 transition-colors duration-200 dark:bg-mint-green dark:hover:bg-mint-green/90 text-sm font-medium"
            >
                <PlusCircleIcon className="w-5 h-5 mr-2" />
                Add New Task
            </button>
            <button
                onClick={onStartPomodoro}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-orange-500 text-white shadow-md hover:bg-orange-600 transition-colors duration-200 dark:bg-orange-600 dark:hover:bg-orange-700"
                title="Start Pomodoro"
            >
                <ClockIcon className="w-5 h-5" />
            </button>
        </div>
    );
};

export default QuickActions;
