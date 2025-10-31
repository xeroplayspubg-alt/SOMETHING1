// Fix: Provide full content for CircleChat.tsx to resolve module not found error.
import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import type { StudyCircle, Message, User, Note } from '../types';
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

const MainChatView: React.FC<{ user: User, circle: StudyCircle, onSummarize: () => void, isSummarizing: boolean, onNavigateToQuiz: () => void }> = ({ user, circle, onSummarize, isSummarizing, onNavigateToQuiz }) => {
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
                             {message.authorId !== user.id && (<img src={`https://picsum.photos/seed/${message.authorId}/100/100`} className="w-8 h-8 rounded-full flex-shrink-0" alt="" />)}
                             <div className={`max-w-md p-3 rounded-2xl shadow-sm ${message.authorId === user.id ? 'bg-primary text-white rounded-br-lg' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-lg'}`}>
                                <p className="text-sm">{message.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2 mb-2">
                    <button onClick={onSummarize} disabled={isSummarizing} className="flex-1 text-sm flex items-center justify-center gap-2 p-2 rounded-lg bg-primary/10 text-primary dark:bg-mint-green/20 dark:text-mint-green hover:bg-primary/20 dark:hover:bg-mint-green/30 disabled:opacity-50">
                        {isSummarizing ? 'Summarizing...' : <><SparklesIcon className="w-4 h-4" /> Summarize</>}
                    </button>
                    <button onClick={onNavigateToQuiz} className="flex-1 text-sm flex items-center justify-center gap-2 p-2 rounded-lg bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-800">
                        <TrophyIcon className="w-4 h-4" /> Quiz Battle
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><PlusIcon className="w-6 h-6" /></button>
                    <input type="text" value={input} 
                        onChange={(e) => { setInput(e.target.value); handleTyping(true); }} 
                        onBlur={() => handleTyping(false)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()} 
                        placeholder="Type a message..." 
                        className="flex-1 w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg focus:ring-2 focus:ring-primary"
                    />
                    <button onClick={handleSend} disabled={!input.trim()} className="p-3 rounded-full bg-primary text-white disabled:bg-gray-400" aria-label="Send message"><SendIcon className="w-5 h-5" /></button>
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
            // Fix: Pass the required 'circleId' prop to CircleScreenShare.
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
            <CircleTopBar circle={circle} onBack={onBack} />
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