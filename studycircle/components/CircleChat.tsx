import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import type { StudyCircle, Message, User } from '../types';
import { circleService } from '../services/circleService';
import { geminiService } from '../services/geminiService';
import { presenceService } from '../services/presenceService';
import CircleTopBar from './CircleTopBar';
import CircleSidebar from './CircleSidebar';
import { SendIcon, SparklesIcon, PlusIcon, TrophyIcon } from './icons';

const CircleNotesBoard = lazy(() => import('./CircleNotesBoard'));
const CircleMediaViewer = lazy(() => import('./CircleMediaViewer'));
const CircleScreenShare = lazy(() => import('./CircleScreenShare'));
const QuizBattleView = lazy(() => import('./QuizBattleView'));

interface CircleChatProps {
    circleId: string;
    onBack: () => void;
    user: User;
}

type CircleView = 'chat' | 'notes' | 'media' | 'screenshare' | 'quiz-battle';

const mockMessages: Message[] = [
    { id: 'm1', authorId: 'user-2', text: "Hey everyone, I just read the 'Attention is All You Need' paper. Mind-blowing stuff!", timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), type: 'text' },
    { id: 'm2', authorId: 'user-3', text: "Totally agree! The transformer architecture is a game-changer.", timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString(), type: 'text' },
    { id: 'm3', authorId: 'user-1', text: "I'm a bit stuck on the multi-head attention part. Can someone explain it like I'm five?", timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(), type: 'text' },
];

const MainChatView: React.FC<{ user: User, circle: StudyCircle, onSummarize: () => void, isSummarizing: boolean, onNavigateToQuiz: () => void }> = ({ user, circle: _circle, onSummarize, isSummarizing, onNavigateToQuiz }) => {
    const [messages, setMessages] = useState<Message[]>(mockMessages);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<number | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);
    
    const handleTyping = (isTyping: boolean) => {
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        presenceService.updatePresence(user.id, { isTyping });
        if (isTyping) {
            typingTimeoutRef.current = window.setTimeout(() => {
                presenceService.updatePresence(user.id, { isTyping: false });
            }, 3000);
        }
    };

    const handleSend = () => {
        if (!input.trim()) return;
        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            authorId: user.id,
            text: input,
            timestamp: new Date().toISOString(),
            type: 'text'
        };
        setMessages(prev => [...prev, newMessage]);
        setInput('');
        handleTyping(false);
    };

    return (
        <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900 overflow-hidden">
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-6">
                    {messages.map((message) => (
                        <div key={message.id} className={`flex items-start gap-3 ${message.authorId === user.id ? 'justify-end' : ''}`}>
                             {/* Improved message bubble styling */}
                             {message.authorId !== user.id && (<img src={`https://picsum.photos/seed/${message.authorId}/100/100`} className="w-8 h-8 rounded-full flex-shrink-0" alt="" />)}
                             <div className={`max-w-md p-3 rounded-xl shadow-md ${message.authorId === user.id ? 'bg-primary text-white rounded-br-none' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'}`}>
                                <p className="text-sm">{message.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            
            {/* Redesigned Footer - Grouped AI Tools and Modern Input */}
            <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                
                {/* AI Tools Bar - FIX: Changed to stack on small screens for better layout */}
                <div className="flex flex-col sm:flex-row gap-3 mb-3 p-3 rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                    <button 
                        onClick={onSummarize} 
                        disabled={isSummarizing} 
                        // FIX: Added w-full to force buttons to stack on mobile 
                        className="w-full text-sm flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500 text-white font-semibold shadow-md hover:bg-indigo-600 disabled:opacity-50 transition-colors"
                    >
                        {isSummarizing ? 'Summarizing...' : <><SparklesIcon className="w-4 h-4" /> AI Summarize</>}
                    </button>
                    <button 
                        onClick={onNavigateToQuiz} 
                        // FIX: Added w-full to force buttons to stack on mobile
                        className="w-full text-sm flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-yellow-500 text-yellow-900 font-semibold shadow-md hover:bg-yellow-600 transition-colors"
                    >
                        <TrophyIcon className="w-4 h-4" /> Start Quiz Battle
                    </button>
                </div>
                
                {/* Main Input Area */}
                <div className="flex items-center gap-2">
                    <button className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Attach file"><PlusIcon className="w-6 h-6" /></button>
                    <input type="text" value={input} 
                        onChange={(e) => { setInput(e.target.value); handleTyping(true); }} 
                        onBlur={() => handleTyping(false)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()} 
                        placeholder="Type a message..." 
                        className="flex-1 w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
                    />
                    <button onClick={handleSend} disabled={!input.trim()} className="p-3 rounded-full bg-primary text-white disabled:bg-gray-400 hover:bg-primary/90 transition-colors" aria-label="Send message">
                        <SendIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};


const CircleChat: React.FC<CircleChatProps> = ({ circleId, onBack, user }) => {
    const [circle, setCircle] = useState<StudyCircle | null>(null);
    const [view, setView] = useState<CircleView>('chat');
    const [isSummarizing, setIsSummarizing] = useState(false);

    useEffect(() => {
        const fetchCircle = async () => {
            const circleData = await circleService.getCircleById(circleId);
            if (circleData) {
                setCircle(circleData);
            }
        };
        fetchCircle();
    }, [circleId]);

    const handleSummarize = async () => {
        if (!circle?.notes) return;
        setIsSummarizing(true);
        try {
            const summary = await geminiService.summarizeNotes(circle.notes);
            alert(`AI Summary:\n\n${summary}`);
        } catch (error) {
            console.error(error);
            alert("Failed to get summary.");
        } finally {
            setIsSummarizing(false);
        }
    };

    const renderView = () => {
        if (!circle) return null;
        switch(view) {
            case 'notes': return <CircleNotesBoard />;
            case 'media': return <CircleMediaViewer />;
            case 'screenshare': return <CircleScreenShare circleId={circleId} />;
            case 'quiz-battle': return <QuizBattleView circle={circle} user={user} />;
            case 'chat':
            default:
                return <MainChatView user={user} circle={circle} onSummarize={handleSummarize} isSummarizing={isSummarizing} onNavigateToQuiz={() => setView('quiz-battle')} />;
        }
    };

    if (!circle) {
        return <div className="flex items-center justify-center h-full">Loading circle...</div>;
    }

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* FIX: Pass activeView and onSetView to CircleTopBar for mobile navigation */}
            <CircleTopBar circle={circle} onBack={onBack} activeView={view} onSetView={setView} /> 
            <div className="flex flex-1 overflow-hidden">
                <CircleSidebar activeView={view} onSetView={setView} circleMembers={circle.members} />
                <main className="flex-1 flex flex-col">
                    <Suspense fallback={<div className="flex items-center justify-center h-full">Loading view...</div>}>
                        {renderView()}
                    </Suspense>
                </main>
            </div>
        </div>
    );
};

export default CircleChat;