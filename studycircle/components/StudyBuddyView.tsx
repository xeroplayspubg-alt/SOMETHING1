import React, { useState, useEffect, useCallback } from 'react';
import type { User, StudyBuddyProfile, BuddyRequest } from '../types';
import { circleService } from '../services/circleService';
import { geminiService } from '../services/geminiService';
import { currentUserProfile } from '../constants';
import { SparklesIcon, FireIcon, UsersIcon, CheckIcon, CloseIcon, SendIcon } from './icons';

const DiscoverView: React.FC<{ user: User }> = ({ user }) => {
    const [recommendations, setRecommendations] = useState<StudyBuddyProfile[]>([]);
    const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(true);

    const fetchRecommendations = useCallback(async () => {
        setIsLoading(true);
        const allProfiles = await circleService.getBuddyProfiles();
        const recs = await geminiService.recommendStudyBuddies(currentUserProfile, allProfiles);
        setRecommendations(recs);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchRecommendations();
    }, [fetchRecommendations]);

    const handleSendRequest = (toUserId: string) => {
        circleService.sendBuddyRequest(user.id, toUserId);
        setSentRequests(prev => new Set(prev).add(toUserId));
        alert(`Study buddy request sent!`);
    };

    if (isLoading) return <div className="p-4 text-center">Finding compatible buddies...</div>

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map(p => {
                const common = p.subjects.filter(s => currentUserProfile.subjects.includes(s));
                return (
                    <div key={p.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <img src={p.avatarUrl} alt={p.name} className="w-16 h-16 rounded-full" />
                            <div>
                                <h4 className="font-bold text-lg">{p.name}</h4>
                                <div className="flex items-center text-sm text-orange-500">
                                    <FireIcon className="w-4 h-4 mr-1" /> {p.streak} day streak
                                </div>
                            </div>
                        </div>
                        <div className="mt-3 text-sm">
                            <p className="font-semibold">Studies:</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                                {p.subjects.map(s => (
                                    <span key={s} className={`px-2 py-0.5 rounded-full text-xs ${common.includes(s) ? 'bg-primary/20 text-primary dark:bg-mint-green/20 dark:text-mint-green font-bold' : 'bg-gray-200 dark:bg-gray-700'}`}>{s}</span>
                                ))}
                            </div>
                        </div>
                        <button 
                            onClick={() => handleSendRequest(p.id)} 
                            disabled={sentRequests.has(p.id)}
                            className="w-full mt-4 py-2 px-3 bg-primary text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 disabled:bg-gray-400">
                            <SendIcon className="w-4 h-4" /> {sentRequests.has(p.id) ? 'Request Sent' : 'Request Buddy'}
                        </button>
                    </div>
                )
            })}
        </div>
    );
};

const RequestsView: React.FC<{ user: User }> = ({ user }) => {
    const [requests, setRequests] = useState<BuddyRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchRequests = useCallback(async () => {
        setIsLoading(true);
        const reqs = await circleService.getIncomingRequests(user.id);
        setRequests(reqs);
        setIsLoading(false);
    }, [user.id]);
    
    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);
    
    // Fix: Changed 'accept' to 'accepted' to match the required type.
    const handleResponse = (reqId: string, action: 'accepted' | 'decline') => {
        circleService.respondToBuddyRequest(reqId, action);
        if(action === 'accepted') alert("Buddy request accepted! A new private circle has been created for you.");
        setRequests(prev => prev.filter(r => r.id !== reqId));
    };

    if (isLoading) return <div className="p-4 text-center">Loading requests...</div>
    if (requests.length === 0) return <div className="p-4 text-center text-gray-500">No new buddy requests.</div>

    return (
        <div className="space-y-3">
            {requests.map(req => (
                <div key={req.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src={req.fromUserAvatarUrl} alt={req.fromUserName} className="w-10 h-10 rounded-full" />
                        <p><span className="font-bold">{req.fromUserName}</span> wants to be your study buddy.</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => handleResponse(req.id, 'accepted')} className="p-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 rounded-full hover:bg-green-200"><CheckIcon className="w-5 h-5" /></button>
                        <button onClick={() => handleResponse(req.id, 'decline')} className="p-2 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-full hover:bg-red-200"><CloseIcon className="w-5 h-5" /></button>
                    </div>
                </div>
            ))}
        </div>
    );
};

const MyBuddiesView: React.FC<{ user: User }> = ({ user }) => {
    const [buddies, setBuddies] = useState<StudyBuddyProfile[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchBuddies = async () => {
            setIsLoading(true);
            const myBuddies = await circleService.getMyBuddies(user.id);
            setBuddies(myBuddies);
            setIsLoading(false);
        };
        fetchBuddies();
    }, [user.id]);

    if (isLoading) return <div className="p-4 text-center">Loading your buddies...</div>
    if (buddies.length === 0) return <div className="p-4 text-center text-gray-500">You haven't added any buddies yet. Go discover some!</div>

    return (
        <div className="space-y-3">
            {buddies.map(buddy => (
                 <div key={buddy.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src={buddy.avatarUrl} alt={buddy.name} className="w-10 h-10 rounded-full" />
                        <div>
                            <p className="font-bold">{buddy.name}</p>
                            <p className="text-xs text-gray-500">Active in the {buddy.activityTime}</p>
                        </div>
                    </div>
                    <button onClick={() => alert("Your private circle with this buddy is available in the main 'Circles' view.")} className="py-1 px-3 bg-primary/10 text-primary dark:bg-mint-green/20 dark:text-mint-green text-sm font-semibold rounded-lg">
                        Message
                    </button>
                </div>
            ))}
        </div>
    );
};

const StudyBuddyView: React.FC<{ user: User }> = ({ user }) => {
    const [view, setView] = useState<'discover' | 'requests' | 'myBuddies'>('discover');

    const renderView = () => {
        switch (view) {
            case 'discover': return <DiscoverView user={user} />;
            case 'requests': return <RequestsView user={user} />;
            case 'myBuddies': return <MyBuddiesView user={user} />;
            default: return null;
        }
    };
    
    return (
        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4">
                <button onClick={() => setView('discover')} className={`px-4 py-2 text-sm font-semibold ${view === 'discover' ? 'border-b-2 border-primary text-primary dark:border-mint-green dark:text-mint-green' : 'text-gray-500'}`}>Discover</button>
                <button onClick={() => setView('requests')} className={`px-4 py-2 text-sm font-semibold ${view === 'requests' ? 'border-b-2 border-primary text-primary dark:border-mint-green dark:text-mint-green' : 'text-gray-500'}`}>Requests</button>
                <button onClick={() => setView('myBuddies')} className={`px-4 py-2 text-sm font-semibold ${view === 'myBuddies' ? 'border-b-2 border-primary text-primary dark:border-mint-green dark:text-mint-green' : 'text-gray-500'}`}>My Buddies</button>
            </div>
            {renderView()}
        </div>
    );
};

export default StudyBuddyView;