
import React, { useEffect, useRef } from 'react';
import type { User } from '../types';
import { CloseIcon, FireIcon } from './icons';

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user }) => {
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            modalRef.current?.focus();
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);
    
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                ref={modalRef}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-sm w-full p-8 relative transform transition-all"
                onClick={(e) => e.stopPropagation()}
                tabIndex={-1}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                    aria-label="Close profile"
                >
                    <CloseIcon className="w-6 h-6 text-gray-500" />
                </button>
                
                <div className="flex flex-col items-center">
                    <img
                        src={user.avatarUrl || `https://picsum.photos/seed/${user.id}/100/100`}
                        alt={user.name}
                        className="w-24 h-24 rounded-full border-4 border-primary dark:border-mint-green mb-4"
                    />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>
                
                <div className="mt-8 grid grid-cols-2 gap-4 text-center">
                    <div className="bg-orange-100 dark:bg-orange-900/50 p-4 rounded-lg">
                        <div className="flex items-center justify-center text-orange-500 mb-1">
                           <FireIcon className="w-6 h-6"/>
                           <span className="text-2xl font-bold ml-1">{user.streakDays}</span>
                        </div>
                        <p className="text-sm font-medium text-orange-600 dark:text-orange-300">Day Streak</p>
                    </div>
                     <div className="bg-blue-100 dark:bg-blue-900/50 p-4 rounded-lg">
                        <span className="text-2xl font-bold text-blue-600 dark:text-blue-300">{Math.floor(user.totalStudyMinutes / 60)}h {user.totalStudyMinutes % 60}m</span>
                        <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mt-1">Total Study Time</p>
                    </div>
                </div>

                <div className="mt-8 space-y-3">
                    <button className="w-full py-2 px-4 bg-gray-200 dark:bg-gray-700 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600">
                        Edit Profile
                    </button>
                    <button onClick={() => { if (window.confirm('Are you sure you want to sign out? This will clear local data.')) { localStorage.clear(); window.location.reload(); } }} className="w-full py-2 px-4 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600">
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileModal;
