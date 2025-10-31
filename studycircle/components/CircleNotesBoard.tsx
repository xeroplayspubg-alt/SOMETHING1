import React, { useState } from 'react';
import type { Note } from '../types';

type PositionedNote = Note & {
    position: { x: number; y: number };
};

const initialNotes: PositionedNote[] = [
    {
        id: 'note-1',
        authorId: 'user-2',
        content: 'Key takeaway from the paper: The transformer architecture relies solely on attention mechanisms, dispensing with recurrence and convolutions entirely.',
        createdAt: new Date().toISOString(),
        position: { x: 20, y: 30 },
    },
    {
        id: 'note-2',
        authorId: 'user-3',
        content: 'Question: How does multi-head attention allow the model to focus on different parts of the input?',
        createdAt: new Date().toISOString(),
        position: { x: 300, y: 100 },
    },
    {
        id: 'note-3',
        authorId: 'user-1',
        content: 'We need to discuss positional encoding. It\'s crucial for the model to understand the sequence order.',
        createdAt: new Date().toISOString(),
        position: { x: 80, y: 250 },
    },
];

const noteColors = [
    'bg-yellow-200 dark:bg-yellow-800',
    'bg-green-200 dark:bg-green-800',
    'bg-blue-200 dark:bg-blue-800',
    'bg-pink-200 dark:bg-pink-800',
];


const CircleNotesBoard: React.FC = () => {
    const [notes, setNotes] = useState<PositionedNote[]>(initialNotes);

    return (
        <div className="flex-1 p-6 overflow-auto bg-gray-100 dark:bg-gray-900 relative">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Collaborative Notes</h2>
            <div className="relative h-full w-full">
                {notes.map((note, index) => (
                    <div
                        key={note.id}
                        className={`absolute p-4 rounded-lg shadow-lg ${noteColors[index % noteColors.length]}`}
                        style={{ top: `${note.position.y}px`, left: `${note.position.x}px`, width: '250px' }}
                    >
                        <p className="text-sm text-gray-800 dark:text-gray-200">{note.content}</p>
                        <p className="text-xs text-right mt-2 text-gray-600 dark:text-gray-400">
                            - Member {note.authorId.split('-')[1]}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CircleNotesBoard;
