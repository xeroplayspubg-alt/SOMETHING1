import React, { useState, useEffect, useCallback } from 'react';
import type { User, StudyBuddyProfile, BuddyRequest } from '../types';
import { circleService } from '../services/circleService';
import { geminiService } from '../services/geminiService';
import { currentUserProfile } from '../constants';
// Assuming 'primary' and 'mint-green' are defined in your Tailwind config for dark mode
import { FireIcon, CheckIcon, CloseIcon, SendIcon } from './icons';
import AnimatedViewWrapper from './AnimatedViewWrapper';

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
        // You might want a more subtle notification than alert()
        // alert(`Study buddy request sent!`); 
    };

    if (isLoading) return <div className="p-8 text-center text-gray-400">Finding compatible buddies...</div>

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"> {/* Increased gap for better spacing */}
            {recommendations.map(p => {
                const common = p.subjects.filter(s => currentUserProfile.subjects.includes(s));
                return (
                    // Enhanced card styling for discover profiles
                    <div key={p.id} className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col items-center text-center">
                        <img src={p.avatarUrl} alt={p.name} className="w-20 h-20 rounded-full border-2 border-primary dark:border-mint-green mb-4" /> {/* Larger avatar with accent border */}
                        <h4 className="font-bold text-xl text-gray-100">{p.name}</h4>
                        <div className="flex items-center text-sm text-orange-400 mt-2"> {/* Softer orange for streak */}
                            <FireIcon className="w-4 h-4 mr-1" /> {p.streak} day streak
                        </div>
                        <div className="mt-4 text-sm w-full">
                            <p className="font-semibold text-gray-300 mb-2">Studies:</p>
                            <div className="flex flex-wrap justify-center gap-2"> {/* Centered subjects */}
                                {p.subjects.map(s => (
                                    <span key={s} className={`px-3 py-1 rounded-full text-xs font-medium ${common.includes(s) ? 'bg-primary/20 text-primary dark:bg-mint-green/20 dark:text-mint-green font-bold' : 'bg-gray-700 text-gray-300'}`}>{s}</span>
                                ))}
                            </div>
                        </div>
                        <button 
                            onClick={() => handleSendRequest(p.id)} 
                            disabled={sentRequests.has(p.id)}
                            className="w-full mt-6 py-2.5 px-3 bg-primary dark:bg-mint-green text-white text-base font-semibold rounded-lg flex items-center justify-center gap-2 disabled:bg-gray-600 disabled:text-gray-400 transition-colors">
                            <SendIcon className="w-5 h-5" /> {sentRequests.has(p.id) ? 'Request Sent' : 'Request Buddy'}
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
    
    const handleResponse = (reqId: string, action: 'accepted' | 'declined') => {
        circleService.respondToBuddyRequest(reqId, action);
        // You might want a more subtle notification
        // if(action === 'accepted') alert("Buddy request accepted! A new private circle has been created for you.");
        setRequests(prev => prev.filter(r => r.id !== reqId));
    };

    if (isLoading) return <div className="p-8 text-center text-gray-400">Loading requests...</div>
    if (requests.length === 0) return <div className="p-8 text-center text-gray-500">No new buddy requests.</div>

    return (
        <div className="space-y-4"> {/* Increased space-y */}
            {requests.map(req => (
                // Enhanced card styling for requests
                <div key={req.id} className="bg-gray-800 p-4 rounded-xl shadow-lg flex items-center justify-between border border-gray-700">
                    <div className="flex items-center gap-4">
                        <img src={req.fromUserAvatarUrl} alt={req.fromUserName} className="w-12 h-12 rounded-full border border-gray-600" /> {/* Slightly larger avatar, subtle border */}
                        <p className="text-gray-100"><span className="font-bold text-primary dark:text-mint-green">{req.fromUserName}</span> wants to be your study buddy.</p>
                    </div>
                    <div className="flex gap-3"> {/* Increased gap for buttons */}
                        <button onClick={() => handleResponse(req.id, 'accepted')} className="p-2.5 bg-green-600 hover:bg-green-700 text-white rounded-full transition-colors" aria-label="Accept request"><CheckIcon className="w-5 h-5" /></button>
                        <button onClick={() => handleResponse(req.id, 'declined')} className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors" aria-label="Decline request"><CloseIcon className="w-5 h-5" /></button>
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

    if (isLoading) return <div className="p-8 text-center text-gray-400">Loading your buddies...</div>
    if (buddies.length === 0) return <div className="p-8 text-center text-gray-500">You haven't added any buddies yet. Go discover some!</div>

    return (
        <div className="space-y-4"> {/* Increased space-y */}
            {buddies.map(buddy => (
                 // Enhanced card styling for my buddies
                 <div key={buddy.id} className="bg-gray-800 p-4 rounded-xl shadow-lg flex items-center justify-between border border-gray-700">
                    <div className="flex items-center gap-4">
                        <img src={buddy.avatarUrl} alt={buddy.name} className="w-12 h-12 rounded-full border border-gray-600" />
                        <div>
                            <p className="font-bold text-gray-100">{buddy.name}</p>
                            <p className="text-sm text-gray-400">Active in the {buddy.activityTime}</p>
                        </div>
                    </div>
                    {/* Message button with accent color */}
                    <button onClick={() => alert("Your private circle with this buddy is available in the main 'Circles' view.")} className="py-2 px-4 bg-primary/20 text-primary dark:bg-mint-green/20 dark:text-mint-green text-sm font-semibold rounded-lg hover:bg-primary/30 dark:hover:bg-mint-green/30 transition-colors">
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
        <AnimatedViewWrapper viewKey={view} className="flex flex-col h-full"> {/* Changed to flex col to manage height better */}
            {/* Tabs with enhanced styling */}
            <div className="flex justify-start border-b border-gray-700 mb-6 px-6 pt-2"> {/* Added padding and darker border */}
                <button onClick={() => setView('discover')} className={`px-4 py-3 text-base font-bold transition-all duration-200 ${view === 'discover' ? 'border-b-2 border-primary text-primary dark:border-mint-green dark:text-mint-green' : 'text-gray-400 hover:text-gray-200'}`}>Discover</button>
                <button onClick={() => setView('requests')} className={`px-4 py-3 text-base font-bold transition-all duration-200 ${view === 'requests' ? 'border-b-2 border-primary text-primary dark:border-mint-green dark:text-mint-green' : 'text-gray-400 hover:text-gray-200'}`}>Requests</button>
                <button onClick={() => setView('myBuddies')} className={`px-4 py-3 text-base font-bold transition-all duration-200 ${view === 'myBuddies' ? 'border-b-2 border-primary text-primary dark:border-mint-green dark:text-mint-green' : 'text-gray-400 hover:text-gray-200'}`}>My Buddies</button>
            </div>
            {/* Content area with internal padding */}
            <div className="flex-1 p-6 overflow-y-auto">
                {renderView()}
            </div>
        </AnimatedViewWrapper>
    );
};

export default StudyBuddyView;