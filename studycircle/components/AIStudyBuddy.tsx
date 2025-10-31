import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import type { Message, StudyFlow, StudyFlowConfig, User } from '../types';
import { geminiService } from '../services/geminiService';
import { circleService } from '../services/circleService';
import { currentUser } from '../constants';
import AnimatedCharacter from './AnimatedCharacter';
import { SendIcon, SparklesIcon, ChatIcon, ClipboardListIcon, UsersIcon } from './icons';

const StudyFlowView = lazy(() => import('./StudyFlowView'));
const StudyBuddyView = lazy(() => import('./StudyBuddyView'));

type AIBuddyMode = 'chat' | 'flow' | 'buddies';

const ChatView: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', authorId: 'ai', text: "Hello! I'm your AI Study Buddy. How can I help you today?", timestamp: new Date().toISOString(), type: 'text' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        const userMessage: Message = { id: `msg-${Date.now()}`, authorId: 'user', text: input, timestamp: new Date().toISOString(), type: 'text' };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        try {
            const assistantResponse = await geminiService.getAIResponse(currentInput, messages);
            setMessages(prev => [...prev, assistantResponse]);
        } catch (error) {
            console.error("Failed to get AI response:", error);
            const errorMessage: Message = { id: `err-${Date.now()}`, authorId: 'ai', text: "I'm sorry, I encountered an error. Please try again.", timestamp: new Date().toISOString(), type: 'text' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-6">
                    {messages.map((message) => (
                        <div key={message.id} className={`flex items-start gap-4 ${message.authorId === 'user' ? 'justify-end' : ''}`}>
                            {message.authorId === 'ai' && (<div className="w-10 h-10 flex-shrink-0"><AnimatedCharacter state="idle" /></div>)}
                            <div className={`max-w-md p-4 rounded-2xl shadow-sm ${message.authorId === 'user' ? 'bg-primary text-white rounded-br-lg' : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-lg'}`}>
                                <p className="whitespace-pre-wrap">{message.text}</p>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                         <div className="flex items-start gap-4">
                            <div className="w-10 h-10 flex-shrink-0"><AnimatedCharacter state="thinking" /></div>
                            <div className="max-w-md p-4 rounded-2xl bg-white dark:bg-gray-800"><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div><div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></div><div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></div></div></div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                    <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask me anything..." className="flex-1 w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg focus:ring-2 focus:ring-primary" disabled={isLoading} />
                    <button onClick={handleSend} disabled={isLoading || !input.trim()} className="p-3 rounded-full bg-primary text-white disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors" aria-label="Send message"><SendIcon className="w-6 h-6" /></button>
                </div>
            </div>
        </>
    );
};

const StudyFlowGenerator: React.FC<{ user: User }> = ({ user }) => {
    const [flows, setFlows] = useState<StudyFlow[]>([]);
    const [activeFlow, setActiveFlow] = useState<StudyFlow | null>(null);
    const [topic, setTopic] = useState('');
    const [duration, setDuration] = useState(7);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    useEffect(() => {
        const loadFlows = async () => {
            const savedFlows = await circleService.getStudyFlows(user.id);
            setFlows(savedFlows);
            if (savedFlows.length > 0) {
                setActiveFlow(savedFlows[0]);
            }
        };
        loadFlows();
    }, [user.id]);

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setError('Please enter a topic.');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const config: StudyFlowConfig = { durationDays: duration };
            const newFlow = await geminiService.generateStudyFlow(topic, config);
            const updatedFlows = [newFlow, ...flows];
            setFlows(updatedFlows);
            setActiveFlow(newFlow);
            await circleService.saveStudyFlows(user.id, updatedFlows);
            setTopic('');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleFlowUpdate = async (updatedFlow: StudyFlow) => {
        const newFlows = flows.map(f => f.id === updatedFlow.id ? updatedFlow : f);
        setFlows(newFlows);
        setActiveFlow(updatedFlow);
        await circleService.saveStudyFlows(user.id, newFlows);
    }

    return (
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                <h3 className="text-xl font-bold mb-4 flex items-center"><SparklesIcon className="w-6 h-6 mr-2 text-primary dark:text-mint-green" /> Create a New Study Flow</h3>
                <div className="space-y-4">
                    <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What topic or exam are you preparing for?" className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg focus:ring-2 focus:ring-primary" />
                    <div className="flex items-center gap-4">
                        <label htmlFor="duration" className="text-sm font-medium">Duration (days):</label>
                        <input id="duration" type="number" value={duration} onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value, 10) || 1))} min="1" max="30" className="w-24 px-3 py-1 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg" />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button onClick={handleGenerate} disabled={isLoading} className="w-full py-2 px-4 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary/90 disabled:bg-gray-400 flex items-center justify-center">
                        {isLoading ? (<><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Generating...</>) : 'Generate Plan'}
                    </button>
                </div>
            </div>

            {flows.length > 0 && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                     <h3 className="text-xl font-bold mb-4">Your Study Plans</h3>
                     <div className="flex flex-wrap gap-2">
                         {flows.map(flow => (
                            <button key={flow.id} onClick={() => setActiveFlow(flow)} className={`px-4 py-2 text-sm font-semibold rounded-full ${activeFlow?.id === flow.id ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}>
                                {flow.title}
                            </button>
                         ))}
                     </div>
                </div>
            )}
            
            <Suspense fallback={<div className="text-center p-8">Loading Study Plan...</div>}>
                {activeFlow && <StudyFlowView key={activeFlow.id} flow={activeFlow} onUpdate={handleFlowUpdate} />}
            </Suspense>

        </div>
    );
};


const AIStudyBuddy: React.FC = () => {
    const [mode, setMode] = useState<AIBuddyMode>('chat');
    
    return (
        <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden pb-16 md:pb-0">
             <div className="p-2 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                    <button onClick={() => setMode('chat')} className={`w-1/3 py-2 text-sm font-bold rounded-md flex items-center justify-center gap-2 transition-colors ${mode === 'chat' ? 'bg-white dark:bg-gray-800 shadow text-primary dark:text-mint-green' : 'text-gray-500'}`}>
                        <ChatIcon className="w-5 h-5" /> Chat
                    </button>
                    <button onClick={() => setMode('flow')} className={`w-1/3 py-2 text-sm font-bold rounded-md flex items-center justify-center gap-2 transition-colors ${mode === 'flow' ? 'bg-white dark:bg-gray-800 shadow text-primary dark:text-mint-green' : 'text-gray-500'}`}>
                       <ClipboardListIcon className="w-5 h-5" /> Study Flow
                    </button>
                    <button onClick={() => setMode('buddies')} className={`w-1/3 py-2 text-sm font-bold rounded-md flex items-center justify-center gap-2 transition-colors ${mode === 'buddies' ? 'bg-white dark:bg-gray-800 shadow text-primary dark:text-mint-green' : 'text-gray-500'}`}>
                       <UsersIcon className="w-5 h-5" /> Study Buddies
                    </button>
                </div>
            </div>
            {mode === 'chat' && <ChatView />}
            {mode === 'flow' && <StudyFlowGenerator user={currentUser} />}
            {mode === 'buddies' && (
                 <Suspense fallback={<div className="text-center p-8">Loading Buddies...</div>}>
                    <StudyBuddyView user={currentUser} />
                </Suspense>
            )}
        </div>
    );
};

export default AIStudyBuddy;