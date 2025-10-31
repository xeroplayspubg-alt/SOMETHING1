import React, { useEffect, useState } from 'react';
import { presenceService } from '../services/presenceService';
import type { CirclePresence } from '../types';

const ActiveMembers: React.FC<{ circleMembers: string[] }> = ({ circleMembers }) => {
  const [presence, setPresence] = useState<CirclePresence[]>([]);

  useEffect(() => {
    const unsubscribe = presenceService.subscribeToPresence(allPresence => {
        // Filter for members of this circle who are online
        const circlePresence = allPresence.filter(p => p.isOnline && circleMembers.includes(p.userId));
        setPresence(circlePresence);
    });
    return () => unsubscribe();
  }, [circleMembers]);

  return (
    <div className="mt-6 flex-1 overflow-y-auto">
      <h3 className="px-2 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        Active Members ({presence.length})
      </h3>
      <div className="mt-2 space-y-1">
        {presence.map((p) => (
          <div key={p.userId} className="flex items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <div className="relative">
                <img
                    src={p.avatarUrl || `https://picsum.photos/seed/${p.userId}/100/100`}
                    alt={p.name}
                    className="w-9 h-9 rounded-full"
                />
                 <div className="absolute -bottom-0.5 -right-0.5">
                    {p.isStudying ? (
                        <span className="relative flex h-3.5 w-3.5" title="Focusing">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-orange-500 border-2 border-white dark:border-gray-800"></span>
                        </span>
                    ) : (
                        <span className="relative flex h-3.5 w-3.5" title="Online">
                            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500 border-2 border-white dark:border-gray-800"></span>
                        </span>
                    )}
                </div>
            </div>
            <div className="ml-3">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{p.name.split(' ')[0]}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    {p.isTyping ? <span className="text-blue-500 italic">Typing...</span> : p.isStudying ? <span className="text-orange-500">Focusing...</span> : 'Online'}
                </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActiveMembers;
