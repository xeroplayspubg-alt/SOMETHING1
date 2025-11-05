// src/components/MyNotesView.tsx
import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
// Import icons for upload, plus, and drag handle (you'll need to create these if they don't exist)
import { UploadIcon, PlusIcon, GripVerticalIcon } from './icons';

// Define types for your notes
interface NoteBlock {
  id: string;
  type: 'text' | 'pdf' | 'image' | 'doc'; // Added 'doc' for clarity
  content: string; // Text content, or URL/name for pdf/image/doc
  topic?: string;
  // Add other properties like file name, upload date, etc.
}

// DND Item Type
const ItemTypes = {
  NOTE_BLOCK: 'noteBlock',
};

// Draggable Note Block Component
const DraggableNoteBlock: React.FC<{
  block: NoteBlock;
  index: number;
  moveBlock: (dragIndex: number, hoverIndex: number) => void;
}> = ({ block, index, moveBlock }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [, drop] = useDrop({
    accept: ItemTypes.NOTE_BLOCK,
    hover(item: { index: number }, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) {
        return;
      }

      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect();

      // Get vertical middle
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

      // Determine mouse position
      const clientOffset = monitor.getClientOffset();

      // Get pixels to the top
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top;

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%

      // Dragging downwards
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      // Dragging upwards
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      // Time to actually perform the action
      moveBlock(dragIndex, hoverIndex);

      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations in render functions,
      // but it's okay here for the sake of performance to avoid costly rerenders.
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.NOTE_BLOCK,
    item: () => ({ id: block.id, index }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  drag(drop(ref));

  const opacity = isDragging ? 0 : 1;

  return (
    <div ref={ref} style={{ opacity }} className="bg-white dark:bg-gray-700 p-3 rounded-lg shadow-sm mb-3 cursor-grab flex items-center">
      <GripVerticalIcon className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
      <div className="flex-1">
        {block.topic && <h4 className="font-semibold text-sm mb-1 text-gray-800 dark:text-gray-100">{block.topic}</h4>}
        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{block.content}</p>
        {/* You could add more sophisticated rendering for different block types here */}
        {block.type !== 'text' && (
          <span className="text-xs text-gray-500 dark:text-gray-400 italic">
            File: {block.content} ({block.type.toUpperCase()})
          </span>
        )}
      </div>
    </div>
  );
};


const MyNotesView: React.FC = () => {
  const [notes, setNotes] = useState<NoteBlock[]>([]);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteTopic, setNewNoteTopic] = useState('');

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real application, you would upload this file to a server
      // and store a URL or ID. For this example, we'll store the file name
      // and a placeholder content.
      const fileType = file.type.split('/')[1] || 'doc'; // e.g., 'pdf', 'jpeg', 'plain'
      const newBlock: NoteBlock = {
        id: `file-${Date.now()}-${file.name}`,
        type: fileType as NoteBlock['type'], // Cast to valid type
        content: file.name, // Storing filename as content for display
        topic: file.name.split('.').slice(0, -1).join('.'), // Topic from filename
      };
      setNotes((prev) => [...prev, newBlock]);
      // Optionally, clear the file input
      event.target.value = '';
    }
  };

  const handleCreateNote = () => {
    if (newNoteContent.trim()) {
      const newBlock: NoteBlock = {
        id: `note-${Date.now()}`,
        type: 'text',
        content: newNoteContent.trim(),
        topic: newNoteTopic.trim() || 'Untitled Note',
      };
      setNotes((prev) => [...prev, newBlock]);
      setNewNoteContent('');
      setNewNoteTopic('');
    }
  };

  // Function to reorder notes using react-dnd
  const moveBlock = useCallback((dragIndex: number, hoverIndex: number) => {
    setNotes((prevNotes: NoteBlock[]) => {
      const updatedNotes = [...prevNotes];
      const [draggedBlock] = updatedNotes.splice(dragIndex, 1);
      updatedNotes.splice(hoverIndex, 0, draggedBlock);
      return updatedNotes;
    });
  }, []);

  return (
    // DndProvider wraps the entire component to enable drag-and-drop
    <DndProvider backend={HTML5Backend}>
      <motion.div
        className="p-6 h-full flex flex-col bg-gray-50 dark:bg-gray-900" // Added background for consistency
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-6">My Notes</h2>

        {/* Note Creation/Upload Section */}
        <div className="bg-gray-100 dark:bg-gray-800 p-5 rounded-xl shadow-lg mb-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Add New Note</h3>
          <div className="flex flex-col gap-4 mb-4">
            <input
              type="text"
              placeholder="Note Topic (optional)"
              value={newNoteTopic}
              onChange={(e) => setNewNoteTopic(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            <textarea
              placeholder="Start typing your note here..."
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              className="flex-1 px-4 py-2 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-primary focus:border-transparent h-28 resize-y min-h-[7rem] transition-all"
            />
            <button
              onClick={handleCreateNote}
              className="flex items-center justify-center gap-2 px-5 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              disabled={!newNoteContent.trim()}
            >
              <PlusIcon className="w-5 h-5" /> Create Note
            </button>
          </div>

          <div className="relative border-t border-gray-200 dark:border-gray-700 pt-5 mt-5">
            <input
              type="file"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif" // Specify accepted file types
            />
            <button className="flex items-center justify-center gap-2 w-full px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
              <UploadIcon className="w-5 h-5" /> Upload Notes (PDF, Doc, Image, etc.)
            </button>
          </div>
        </div>

        {/* Existing Notes Section */}
        <div className="flex-1 overflow-y-auto pr-3 -mr-3"> {/* Added negative margin to account for scrollbar */}
          {notes.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center mt-10 text-lg">
              No notes yet. Start by creating one or uploading a file!
            </p>
          ) : (
            <div className="space-y-3">
              {notes.map((block, index) => (
                <DraggableNoteBlock
                  key={block.id}
                  index={index}
                  block={block}
                  moveBlock={moveBlock}
                />
              ))}
            </div>
          )}
        </div>

        {/* AI Note Suggestion Area (Future Enhancement - Placeholder) */}
        <div className="bg-gray-100 dark:bg-gray-800 p-5 rounded-xl shadow-lg mt-6">
          <h3 className="text-xl font-bold mb-3 text-gray-800 dark:text-gray-100">AI Note Suggestions</h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm">
            AI will suggest relevant notes based on your current chat or provide summaries of selected notes here. (Feature coming soon!)
          </p>
        </div>
      </motion.div>
    </DndProvider>
  );
};

export default MyNotesView;