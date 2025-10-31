import type { StudyCircle, Note, StudyFlow, StudyBuddyProfile, BuddyRequest } from '../types';
import { mockProfiles, currentUserProfile } from '../constants';

const mockUsers = Array.from({ length: 20 }, (_, i) => `user-${i + 2}`);

const mockNotes: Note[] = [
    { id: 'note-1', authorId: 'user-2', content: 'Key takeaway from the paper: Transformer architecture relies solely on attention mechanisms.', createdAt: new Date().toISOString() },
    { id: 'note-2', authorId: 'user-3', content: 'Question: How does multi-head attention allow the model to focus on different parts of the input?', createdAt: new Date().toISOString() },
    { id: 'note-3', authorId: 'user-1', content: 'We need to discuss positional encoding. It\'s crucial for sequence order.', createdAt: new Date().toISOString(), lastEditedBy: 'user-1' },
    { id: 'note-4', authorId: 'user-4', content: 'Let\'s create a summary of the pros and cons of this approach for our next meeting.', createdAt: new Date().toISOString() },
];

const mockCircles: StudyCircle[] = [
    {
        id: 'circle-1',
        name: 'Machine Learning Enthusiasts',
        description: 'A group for discussing the latest in ML, from theory to practical applications. We review papers, work on projects, and prepare for interviews.',
        members: ['user-1', ...mockUsers.slice(0, 4)],
        notes: mockNotes,
    },
    {
        id: 'circle-2',
        name: 'Quantum Computing Explorers',
        description: 'Diving deep into the mind-bending world of quantum computing. All levels welcome, from curious beginners to seasoned physicists.',
        members: ['user-1', ...mockUsers.slice(4, 6)],
        notes: [
            { id: 'note-q1', authorId: 'user-5', content: 'Qubit states and superposition are the first things to master.', createdAt: new Date().toISOString() }
        ]
    },
    {
        id: 'circle-3',
        name: 'Frontend Wizards',
        description: 'Crafting beautiful and performant user interfaces with React, Vue, and Svelte. We share components, tips, and have weekly code challenges.',
        members: [...mockUsers.slice(6, 10)],
    },
    {
        id: 'circle-4',
        name: 'Calculus Champions',
        description: 'Struggling with derivatives or integrals? This is the place for you. We solve problems together and help each other ace exams.',
        members: ['user-1', ...mockUsers.slice(10, 15)],
    },
    {
        id: 'circle-5',
        name: 'History Buffs Society',
        description: 'From ancient Rome to modern revolutions, we discuss it all. Join us for lively debates and documentary nights.',
        members: [...mockUsers.slice(15, 17)],
    },
     {
        id: 'circle-6',
        name: 'Python Problem Solvers',
        description: 'A dedicated group for solving complex algorithmic problems using Python. We tackle challenges from platforms like LeetCode and HackerRank.',
        members: ['user-1', ...mockUsers.slice(17, 20)],
    },
];

// In-memory store for mock data to simulate a backend
let circlesDB: StudyCircle[] = JSON.parse(JSON.stringify(mockCircles));

const getCircles = (): Promise<StudyCircle[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(JSON.parse(JSON.stringify(circlesDB)));
        }, 500);
    });
};

const getCircleById = (id: string): Promise<StudyCircle | undefined> => {
     return new Promise(resolve => {
        setTimeout(() => {
            resolve(circlesDB.find(c => c.id === id));
        }, 300);
    });
};

const updateNote = (circleId: string, noteId: string, content: string, authorId: string): Promise<Note | undefined> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const circleIndex = circlesDB.findIndex(c => c.id === circleId);
            if (circleIndex === -1 || !circlesDB[circleIndex].notes) {
                return reject(new Error("Circle or notes not found"));
            }
            const noteIndex = circlesDB[circleIndex].notes!.findIndex(n => n.id === noteId);
            if (noteIndex === -1) {
                return reject(new Error("Note not found"));
            }
            circlesDB[circleIndex].notes![noteIndex].content = content;
            circlesDB[circleIndex].notes![noteIndex].lastEditedBy = authorId;
            resolve(circlesDB[circleIndex].notes![noteIndex]);
        }, 400);
    });
};

// --- Study Flow Service ---
const STUDY_FLOWS_STORAGE_KEY = 'studyFlows_';

const getStudyFlows = (userId: string): Promise<StudyFlow[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const flowsJson = localStorage.getItem(`${STUDY_FLOWS_STORAGE_KEY}${userId}`);
            resolve(flowsJson ? JSON.parse(flowsJson) : []);
        }, 300);
    });
};

const saveStudyFlows = (userId: string, flows: StudyFlow[]): Promise<void> => {
     return new Promise(resolve => {
        setTimeout(() => {
            localStorage.setItem(`${STUDY_FLOWS_STORAGE_KEY}${userId}`, JSON.stringify(flows));
            resolve();
        }, 300);
    });
};


// --- Study Buddy Service ---
const BUDDY_REQUESTS_KEY = 'buddyRequests';
const MY_BUDDIES_KEY = 'myBuddies_';

const getBuddyProfiles = (): Promise<StudyBuddyProfile[]> => {
    return new Promise(resolve => setTimeout(() => resolve(mockProfiles), 200));
};

const sendBuddyRequest = (fromUserId: string, toUserId: string): Promise<void> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const requests: BuddyRequest[] = JSON.parse(localStorage.getItem(BUDDY_REQUESTS_KEY) || '[]');
            const existing = requests.find(r => r.fromUserId === fromUserId && r.toUserId === toUserId && r.status === 'pending');
            if (!existing) {
                const newRequest: BuddyRequest = { id: `req-${Date.now()}`, fromUserId, toUserId, status: 'pending' };
                requests.push(newRequest);
                localStorage.setItem(BUDDY_REQUESTS_KEY, JSON.stringify(requests));
            }
            resolve();
        }, 300);
    });
};

const getIncomingRequests = (userId: string): Promise<BuddyRequest[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const allRequests: BuddyRequest[] = JSON.parse(localStorage.getItem(BUDDY_REQUESTS_KEY) || '[]');
            const incoming = allRequests.filter(r => r.toUserId === userId && r.status === 'pending');
            const populated = incoming.map(req => {
                const fromUser = mockProfiles.find(p => p.id === req.fromUserId);
                return { ...req, fromUserName: fromUser?.name, fromUserAvatarUrl: fromUser?.avatarUrl };
            });
            resolve(populated);
        }, 300);
    });
};

const getMyBuddies = (userId: string): Promise<StudyBuddyProfile[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const buddyIds: string[] = JSON.parse(localStorage.getItem(`${MY_BUDDIES_KEY}${userId}`) || '[]');
            resolve(mockProfiles.filter(p => buddyIds.includes(p.id)));
        }, 300);
    });
};

const createPrivateCircle = (userAId: string, userBId: string): Promise<StudyCircle> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const userA = mockProfiles.find(p => p.id === userAId) || { name: 'User A' };
            const userB = mockProfiles.find(p => p.id === userBId) || { name: 'User B' };
            const newCircle: StudyCircle = {
                id: `private-${userAId}-${userBId}`,
                name: `1-on-1: ${userA.name.split(' ')[0]} & ${userB.name.split(' ')[0]}`,
                description: `A private study space for ${userA.name} and ${userB.name}.`,
                members: [userAId, userBId],
                notes: [],
            };
            // Avoid creating duplicate circles
            if (!circlesDB.some(c => c.id === newCircle.id)) {
                circlesDB.push(newCircle);
            }
            resolve(newCircle);
        }, 100);
    });
};

// Fix: Changed 'accept' to 'accepted' to match the BuddyRequest status type.
const respondToBuddyRequest = (requestId: string, action: 'accepted' | 'decline'): Promise<void> => {
    return new Promise(resolve => {
        setTimeout(async () => {
            let allRequests: BuddyRequest[] = JSON.parse(localStorage.getItem(BUDDY_REQUESTS_KEY) || '[]');
            const requestIndex = allRequests.findIndex(r => r.id === requestId);
            if (requestIndex > -1) {
                const request = allRequests[requestIndex];
                allRequests[requestIndex].status = action;
                localStorage.setItem(BUDDY_REQUESTS_KEY, JSON.stringify(allRequests));

                if (action === 'accepted') {
                    const { fromUserId, toUserId } = request;
                    const fromBuddies: string[] = JSON.parse(localStorage.getItem(`${MY_BUDDIES_KEY}${fromUserId}`) || '[]');
                    const toBuddies: string[] = JSON.parse(localStorage.getItem(`${MY_BUDDIES_KEY}${toUserId}`) || '[]');
                    if (!fromBuddies.includes(toUserId)) fromBuddies.push(toUserId);
                    if (!toBuddies.includes(fromUserId)) toBuddies.push(fromUserId);
                    localStorage.setItem(`${MY_BUDDIES_KEY}${fromUserId}`, JSON.stringify(fromBuddies));
                    localStorage.setItem(`${MY_BUDDIES_KEY}${toUserId}`, JSON.stringify(toBuddies));
                    await createPrivateCircle(fromUserId, toUserId);
                }
            }
            resolve();
        }, 400);
    });
};

export const circleService = {
    getCircles,
    getCircleById,
    updateNote,
    getStudyFlows,
    saveStudyFlows,
    getBuddyProfiles,
    sendBuddyRequest,
    getIncomingRequests,
    respondToBuddyRequest,
    getMyBuddies,
    createPrivateCircle,
};