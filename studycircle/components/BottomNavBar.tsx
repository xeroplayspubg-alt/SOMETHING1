import React from 'react';
import type { View } from '../types'; 
import { HomeIcon, CirclesIcon, TimerIcon, SparklesIcon, CardsIcon } from './icons'; // Assuming icons are defined

interface BottomNavBarProps {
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

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeView, onNavigate }) => {
  return (
    // Only show on mobile (<md)
    <nav className="md:hidden fixed inset-x-0 bottom-0 z-50 h-16 
                    bg-white dark:bg-gray-800 shadow-2xl shadow-gray-400/50 dark:shadow-black/50">
      <div className="flex justify-around items-center h-full max-w-lg mx-auto">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`flex flex-col items-center justify-center p-1 group 
                        transition-all duration-300 ease-in-out 
                        ${activeView === item.view 
                          ? 'text-mint-green dark:text-mint-green scale-105'
                          : 'text-gray-500 dark:text-gray-400 hover:text-mint-green/80 dark:hover:text-mint-green/80'
                        }`}
            title={item.label}
          >
            {/* Icon with a subtle lift/scale animation */}
            <item.icon className={`w-6 h-6 transition-transform duration-300 ease-out 
              ${activeView === item.view ? 'transform -translate-y-0.5' : 'group-hover:scale-110'}`} /> 
            <span className="text-xs mt-1 font-medium transition-all duration-200">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNavBar;