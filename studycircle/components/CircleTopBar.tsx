import React from 'react';
import type { StudyCircle } from '../types';
import { BackIcon } from './icons';

interface CircleTopBarProps {
    circle: StudyCircle;
    onBack: () => void;
}

const CircleTopBar: React.FC<CircleTopBarProps> = ({ circle, onBack }) => {
    return (
        <div className="h-16 flex-shrink-0 flex items-center justify-between px-4 md:px-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden mr-2">
                    <BackIcon className="w-6 h-6" />
                </button>
                <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">{circle.name}</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{circle.members.length} members</p>
                </div>
            </div>
            <div className="flex items-center -space-x-2">
                {circle.members.slice(0, 4).map(memberId => (
                     <img 
                        key={memberId}
                        className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800"
                        src={`https://picsum.photos/seed/${memberId}/100/100`}
                        alt={`Member ${memberId}`}
                     />
                ))}
                {circle.members.length > 4 && (
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-semibold border-2 border-white dark:border-gray-800">
                        +{circle.members.length - 4}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CircleTopBar;