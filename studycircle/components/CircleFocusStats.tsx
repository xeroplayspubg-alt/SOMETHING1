import React, { useEffect, useState } from 'react';
import { presenceService } from '../services/presenceService';
import type { CirclePresence } from '../types';
import { FireIcon, ChatIcon, UserIcon } from './icons';

const CircleFocusStats: React.FC = () => {
  const [presence, setPresence] = useState<CirclePresence[]>([]);

  useEffect(() => {
    const unsubscribe = presenceService.subscribeToPresence(setPresence);
    return () => unsubscribe();
  }, []);

  const activeCount = presence.filter((p) => p.isStudying).length;
  const typingCount = presence.filter((p) => p.isTyping).length;

  return (
    // Applied fix: Increased inner padding (p-5) and added background/shadow for better visual distinction
    <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm bg-gray-50 dark:bg-gray-900">
      <h3 className="text-md font-bold mb-3 text-gray-800 dark:text-white">Live Stats</h3>
      <div className="space-y-2 text-sm">
        <div className="flex items-center text-gray-600 dark:text-gray-300">
            <FireIcon className="w-4 h-4 mr-2 text-orange-500" />
            <span className="font-semibold mr-1">{activeCount}</span> in focus mode
        </div>
        <div className="flex items-center text-gray-600 dark:text-gray-300">
            <ChatIcon className="w-4 h-4 mr-2 text-blue-500" />
            <span className="font-semibold mr-1">{typingCount}</span> typing
        </div>
         <div className="flex items-center text-gray-600 dark:text-gray-300">
            <UserIcon className="w-4 h-4 mr-2 text-green-500" />
            <span className="font-semibold mr-1">{presence.length}</span> online
        </div>
      </div>
    </div>
  );
};

export default CircleFocusStats;