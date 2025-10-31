
import React from 'react';
import type { View } from '../types';
import { HomeIcon, CirclesIcon, TimerIcon, SparklesIcon, CardsIcon } from './icons';

interface BottomNavBarProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const navItems: { view: View; label: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
  { view: 'dashboard', label: 'Home', icon: HomeIcon },
  { view: 'circles', label: 'Circles', icon: CirclesIcon },
  { view: 'pomodoro', label: 'Timer', icon: TimerIcon },
  { view: 'ai-buddy', label: 'AI Buddy', icon: SparklesIcon },
  { view: 'flashcards', label: 'Cards', icon: CardsIcon },
];

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeView, onNavigate }) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 flex justify-around items-center">
      {navItems.map((item) => (
        <button
          key={item.view}
          onClick={() => onNavigate(item.view)}
          className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ${
            activeView === item.view ? 'text-primary dark:text-mint-green' : 'text-gray-500 dark:text-gray-400'
          }`}
          aria-label={item.label}
        >
          <item.icon className={`w-6 h-6 mb-1 transition-transform ${activeView === item.view ? 'animate-bounceIn' : ''}`} />
          <span className="text-xs font-medium">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default BottomNavBar;
