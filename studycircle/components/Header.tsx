
import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import { SunIcon, MoonIcon, FireIcon, CommandIcon } from './icons';

interface HeaderProps {
  user: User;
  onOpenProfile: () => void;
  onOpenCommandPalette: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onOpenProfile, onOpenCommandPalette }) => {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    }
    setIsDark(!isDark);
  };

  return (
    <header className="h-16 flex-shrink-0 flex items-center justify-between px-4 md:px-8 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
      <h1 className="md:hidden text-lg font-bold text-primary dark:text-mint-green">StudyCircle</h1>
      <div className="flex-1 flex justify-end items-center space-x-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? <SunIcon className="w-6 h-6 text-yellow-400" /> : <MoonIcon className="w-6 h-6 text-gray-700" />}
        </button>
        <button
          onClick={onOpenCommandPalette}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Open command palette"
        >
          <CommandIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
        <button onClick={onOpenProfile} className="flex items-center space-x-2" aria-label="Open profile">
          <div className="relative">
            <img
              src={user.avatarUrl || `https://picsum.photos/seed/${user.id}/100/100`}
              alt={user.name}
              className="w-10 h-10 rounded-full border-2 border-primary dark:border-mint-green"
            />
            {user.streakDays > 0 && (
              <div className="absolute -bottom-1 -right-1 bg-white dark:bg-gray-800 rounded-full p-0.5">
                <div className="flex items-center justify-center bg-orange-100 dark:bg-orange-900 rounded-full px-1.5 py-0.5">
                  <FireIcon className="w-3 h-3 text-orange-500" />
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-300 ml-0.5">{user.streakDays}</span>
                </div>
              </div>
            )}
          </div>
        </button>
      </div>
    </header>
  );
};

export default Header;
