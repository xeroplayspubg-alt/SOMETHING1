// AIStudyBuddy.tsx
import React, { useState, useRef, useEffect, lazy, Suspense, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSound from 'use-sound';
import type { Message, StudyFlow, StudyFlowConfig, User } from '../types';
import { geminiService } from '../services/geminiService';
import { circleService } from '../services/circleService';
import { currentUser } from '../constants';
import AnimatedCharacter from './AnimatedCharacter';
// MODIFIED: Added NotesIcon import
import { SendIcon, SparklesIcon, ChatIcon, ClipboardListIcon, UsersIcon, NotesIcon } from './icons';

// We'll import MyNotesView once it's created. For now, keep it commented out or remove if not present.
const StudyFlowView = lazy(() => import('./StudyFlowView'));
const StudyBuddyView = lazy(() => import('./StudyBuddyView'));
const MyNotesView = lazy(() => import('./MyNotesView')); // NEW: Lazy load MyNotesView

// MODIFIED: Added 'mynotes' to AIBuddyMode type
type AIBuddyMode = 'chat' | 'flow' | 'buddies' | 'mynotes';

/* ----------------------------- ChatView ----------------------------- */
const ChatView: React.FC = memo(() => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      authorId: 'ai',
      text: "👋 Hey there! I'm your AI Study Buddy. How can I help you today?",
      timestamp: new Date().toISOString(),
      type: 'text',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sound effects
  const [playSend] = useSound('/sounds/send.mp3', { volume: 0.4 });
  const [playReceive] = useSound('/sounds/receive.mp3', { volume: 0.4 });
  const [playTyping, { stop: stopTyping }] = useSound('/sounds/typing.mp3', { volume: 0.2, loop: true });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(scrollToBottom, [messages, scrollToBottom]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      authorId: 'user',
      text: input.trim(),
      timestamp: new Date().toISOString(),
      type: 'text',
    };

    setMessages((prev) => [...prev, userMessage]);
    playSend();
    setInput('');
    setIsLoading(true);
    playTyping(); // start looping typing sound

    try {
      const response = await geminiService.getAIResponse(userMessage.text, messages);
      setMessages((prev) => [...prev, response]);
      playReceive();
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          authorId: 'ai',
          text: "⚠️ Sorry, something went wrong. Try again?",
          timestamp: new Date().toISOString(),
          type: 'text',
        },
      ]);
    } finally {
      setIsLoading(false);
      stopTyping();
    }
  };

  return (
    <motion.div
      className="flex flex-col h-full overflow-hidden"
      key="chat"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* Messages */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex items-start gap-4 ${msg.authorId === 'user' ? 'justify-end' : ''}`}
          >
            {msg.authorId === 'ai' && (
              <div className="w-10 h-10 flex-shrink-0">
                <AnimatedCharacter state="idle" />
              </div>
            )}
            <div
              className={`max-w-md p-4 rounded-2xl shadow-sm break-words ${
                msg.authorId === 'user'
                  ? 'bg-primary text-white rounded-br-lg'
                  : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-lg'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="flex items-start gap-4"
          >
            <div className="w-10 h-10 flex-shrink-0">
              <AnimatedCharacter state="thinking" />
            </div>
            <div className="max-w-md p-4 rounded-2xl bg-white dark:bg-gray-800">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></div>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything..."
            className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg focus:ring-2 focus:ring-primary"
            disabled={isLoading}
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-3 rounded-full bg-primary text-white disabled:bg-gray-400 transition-all"
          >
            <SendIcon className="w-6 h-6" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
});

/* ----------------------------- AIStudyBuddy ----------------------------- */
const AIStudyBuddy: React.FC = () => {
  const [mode, setMode] = useState<AIBuddyMode>('chat');
  const [playSwitch] = useSound('/sounds/switch.mp3', { volume: 0.4 });

  const navItems = [
    { mode: 'chat', icon: ChatIcon, label: 'Chat' },
    { mode: 'flow', icon: ClipboardListIcon, label: 'Study Flows' },
    { mode: 'buddies', icon: UsersIcon, label: 'Study Buddies' },
    // MODIFIED: Added 'mynotes' to navItems
    { mode: 'mynotes', icon: NotesIcon, label: 'My Notes' }, // New item
  ] as const;

  const handleModeSwitch = (m: AIBuddyMode) => {
    playSwitch();
    setMode(m);
  };

  return (
    <div className="fixed inset-0 flex bg-gray-50 dark:bg-gray-900 overflow-hidden rounded-xl shadow-lg pt-12">
      {/* Sidebar */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="p-4 bg-gray-100 dark:bg-gray-800 flex flex-col items-center gap-4 w-20 flex-shrink-0 pt-4"
      >
        {navItems.map(({ mode: m, icon: Icon, label }) => (
          <motion.button
            key={m}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.1 }}
            onClick={() => handleModeSwitch(m)}
            title={label}
            className={`relative w-12 h-12 my-2 rounded-full flex items-center justify-center transition-colors ${
              mode === m
                ? 'bg-primary text-white'
                : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Icon className="w-6 h-6" />
          </motion.button>
        ))}
      </motion.div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {mode === 'chat' && <ChatView key="chat" />}
          {mode === 'flow' && (
            <Suspense fallback={<div className="text-center p-8 animate-pulse">Loading Study Flow...</div>}>
              <div className="flex-1 overflow-y-auto">
                <StudyFlowView key="flow" flow={{} as StudyFlow} onUpdate={() => {}} />
              </div>
            </Suspense>
          )}
          {mode === 'buddies' && (
            <Suspense fallback={<div className="text-center p-8 animate-pulse">Loading Buddies...</div>}>
              <div className="flex-1 overflow-y-auto">
                <StudyBuddyView user={currentUser} />
              </div>
            </Suspense>
          )}
          {/* MODIFIED: Added 'mynotes' case with lazy loading */}
          {mode === 'mynotes' && (
            <Suspense fallback={<div className="text-center p-8 animate-pulse">Loading My Notes...</div>}>
              <div className="flex-1 overflow-y-auto">
                <MyNotesView key="mynotes" />
              </div>
            </Suspense>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AIStudyBuddy;