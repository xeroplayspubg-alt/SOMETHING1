
import React, { useState, useEffect, useRef } from 'react';
import type { View } from '../types';
import { HomeIcon, CirclesIcon, TimerIcon, SparklesIcon, CardsIcon } from './icons';

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (view: View) => void;
}

const commands = [
    { name: 'Dashboard', view: 'dashboard', icon: HomeIcon },
    { name: 'Circles', view: 'circles', icon: CirclesIcon },
    { name: 'Pomodoro', view: 'pomodoro', icon: TimerIcon },
    { name: 'AI Buddy', view: 'ai-buddy', icon: SparklesIcon },
    { name: 'Flashcards', view: 'flashcards', icon: CardsIcon },
];

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onNavigate }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setSearchTerm('');
            // Timeout to allow the dialog to render before focusing
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    const filteredCommands = commands.filter(cmd =>
        cmd.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (view: View) => {
        onNavigate(view);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-xl w-full mx-4"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                    <input
                        ref={inputRef}
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Type a command or search..."
                        className="w-full px-4 py-2 bg-transparent border-none focus:ring-0 text-gray-800 dark:text-gray-200"
                    />
                </div>
                <div className="p-2 max-h-96 overflow-y-auto">
                    {filteredCommands.length > 0 ? (
                        <ul>
                            {filteredCommands.map(cmd => (
                                <li key={cmd.view}>
                                    <button
                                        onClick={() => handleSelect(cmd.view as View)}
                                        className="w-full flex items-center text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        <cmd.icon className="w-5 h-5 mr-3 text-gray-500" />
                                        <span className="text-gray-800 dark:text-gray-200">{cmd.name}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="p-4 text-center text-gray-500">No results found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
