
import React from 'react';
import type { View } from '../types';
import { HomeIcon, CirclesIcon, TimerIcon, SparklesIcon, CardsIcon, UserIcon } from './icons';

interface SidebarProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const navItems: { view: View; label: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: HomeIcon },
  { view: 'circles', label: 'Circles', icon: CirclesIcon },
  { view: 'pomodoro', label: 'Pomodoro', icon: TimerIcon },
  { view: 'ai-buddy', label: 'AI Buddy', icon: SparklesIcon },
  { view: 'flashcards', label: 'Flashcards', icon: CardsIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ activeView, onNavigate }) => {
  return (
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
      <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-xl font-bold text-primary dark:text-mint-green">StudyCircle</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
              activeView === item.view
                ? 'bg-primary/10 text-primary dark:bg-mint-green/20 dark:text-mint-green'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <item.icon className="w-5 h-5 mr-3" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
