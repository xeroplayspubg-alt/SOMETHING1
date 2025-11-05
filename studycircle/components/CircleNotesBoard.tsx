import React, { useState } from 'react';
import type { Note } from '../types';
// Removed: import { PlusIcon, ImageIcon, PaperClipIcon } from './icons'; // These are causing the 'does not provide an export' error

// Renamed interface and updated to use the standard Note type
interface NoteCardProps {
    note: Note;
    colorClass: string;
}

// Reusable component for displaying a Note Card
const NoteCard: React.FC<NoteCardProps> = ({ note, colorClass }) => {
    // Extracting member number for display. Use a fallback if the ID format changes.
    const memberIdNumber = note.authorId.split('-')[1] || 'Guest';

    return (
        // Re-added 'relative' and ensured transform is present for the sticky note effect.
        <div 
            className={`relative p-5 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 ${colorClass}`}
            // A subtle transform to make it look like a real sticky note
            style={{ transform: `rotate(${Math.floor(Math.random() * 5 - 2)}deg)` }}
        >
            {/* Re-introduced the absolute positioned dot for the pin/indicator */}
            <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-gray-700 dark:bg-gray-200 shadow-inner"></div>
            
            {/* FIX: Added break-words to prevent long content from breaking the grid column width */}
            <p className="text-sm text-gray-800 dark:text-gray-100 mb-3 break-words">{note.content}</p>
            
            <div className="pt-3 border-t border-gray-300 dark:border-gray-600 flex justify-between items-center">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                    ~ Member {memberIdNumber}
                </p>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(note.createdAt).toLocaleDateString()}
                </span>
            </div>
        </div>
    );
};


// Initial notes array
const initialNotes: Note[] = [
    {
        id: 'note-1',
        authorId: 'user-2',
        content: 'Key takeaway from the paper: The transformer architecture relies solely on attention mechanisms, dispensing with recurrence and convolutions entirely.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
        id: 'note-2',
        authorId: 'user-3',
        content: 'Question: How does multi-head attention allow the model to focus on different parts of the input?',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
    },
    {
        id: 'note-3',
        authorId: 'user-1',
        content: 'We need to discuss positional encoding. It\'s crucial for the model to understand the sequence order.',
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
        id: 'note-4',
        authorId: 'user-4',
        content: 'Action Item: Schedule a session next week to walk through a PyTorch implementation of the decoder stack.',
        createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    },
];

const noteColors = [
    'bg-yellow-100 dark:bg-yellow-800',
    'bg-green-100 dark:bg-green-800',
    'bg-blue-100 dark:bg-blue-800',
    'bg-pink-100 dark:bg-pink-800',
];


const CircleNotesBoard: React.FC = () => {
    const [notes, setNotes] = useState<Note[]>(initialNotes);
    const [newNoteContent, setNewNoteContent] = useState('');

    const handleAddNote = () => {
        if (!newNoteContent.trim()) return;

        // Use a mock ID for the current user
        const newNote: Note = {
            id: `note-${Date.now()}`,
            authorId: 'user-current', 
            content: newNoteContent,
            createdAt: new Date().toISOString(),
        };

        // Prepend the new note to the list
        setNotes([newNote, ...notes]);
        setNewNoteContent('');
    };
    
    // Mock handler for adding non-text components
    const handleAddMedia = (type: string) => {
        alert(`MOCK: A new ${type} component would be added to the board here.`);
    };

    return (
        <div className="flex-1 p-6 overflow-auto bg-gray-100 dark:bg-gray-900">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Collaborative Notes</h2>
            
            {/* New Note Input Area - Sticky and prominent */}
            <div className="sticky top-0 z-20 p-4 mb-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <textarea
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="Add a new collaborative note, idea, or action item..."
                    rows={3}
                    className="w-full p-3 mb-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-primary focus:border-primary resize-none"
                />
                
                {/* Fixed: Button layout to stack on mobile and use space-y-3/mt-3 for separation */}
                <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center space-y-3 md:space-y-0 md:space-x-3">
                    <div className="flex space-x-3 w-full md:w-auto">
                        <button 
                            onClick={() => handleAddMedia('Image')}
                            className="flex-1 flex items-center justify-center text-sm px-3 py-1.5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            <span className="mr-1.5">🖼️</span> Image
                        </button>
                        <button 
                            onClick={() => handleAddMedia('File')}
                            className="flex-1 flex items-center justify-center text-sm px-3 py-1.5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            <span className="mr-1.5">📎</span> File
                        </button>
                    </div>
                    {/* Make Add Note button full width on mobile, auto on desktop */}
                    <button
                        onClick={handleAddNote}
                        disabled={!newNoteContent.trim()}
                        className="flex-shrink-0 flex items-center justify-center text-sm px-4 py-2 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary/90 disabled:bg-gray-400 transition-colors w-full md:w-auto"
                    >
                        <span className="mr-1.5 text-lg leading-none">+</span> Add Note
                    </button>
                </div>
            </div>

            {/* Responsive Grid for Notes - Fixes Desktop Grid Issue with break-words */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {notes.map((note, index) => (
                    <NoteCard 
                        key={note.id} 
                        note={note} 
                        // Use a different color for the current user's notes for visual distinction
                        colorClass={note.authorId === 'user-current' ? 'bg-indigo-200 dark:bg-indigo-700' : noteColors[index % noteColors.length]} 
                    />
                ))}
            </div>
            
            {notes.length === 0 && (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    No notes have been added yet. Start brainstorming!
                </div>
            )}
        </div>
    );
};

export default CircleNotesBoard;