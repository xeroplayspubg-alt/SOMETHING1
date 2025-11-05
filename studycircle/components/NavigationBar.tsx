import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { View } from '../types';
import { HomeIcon, CirclesIcon, TimerIcon, SparklesIcon, CardsIcon, UserIcon, PlayIcon, PauseIcon, ResetIcon } from './icons';
import { presenceService } from '../services/presenceService';
import { currentUser } from '../constants';

// usePomodoro hook for managing timer logic
const usePomodoro = (initialWorkMinutes = 25, initialBreakMinutes = 5) => {
  const [workMinutes, setWorkMinutes] = useState(initialWorkMinutes);
  const [breakMinutes, _setBreakMinutes] = useState(initialBreakMinutes); // Keep track of break minutes
    const [mode, setMode] = useState<'work' | 'break'>('work');
    const [timeLeft, setTimeLeft] = useState(initialWorkMinutes * 60);
    const [isActive, setIsActive] = useState(false);
    const [sessions, setSessions] = useState(0);
    const intervalRef = useRef<number | null>(null);

    const reset = useCallback(() => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsActive(false);
        setMode('work');
        setTimeLeft(workMinutes * 60);
        setSessions(0);
    }, [workMinutes]);

    // Function to update work minutes
    const setCustomWorkMinutes = useCallback((minutes: number) => {
        setWorkMinutes(minutes);
        // Only update time left if not active, or if mode is work and we're setting a new work time
        if (!isActive || mode === 'work') {
            setTimeLeft(minutes * 60);
            setMode('work'); // Ensure mode is work when setting new time
        }
    }, [isActive, mode]);

    useEffect(() => {
        if (isActive) {
            intervalRef.current = window.setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isActive]);

    useEffect(() => {
        if (timeLeft <= 0) {
            if (mode === 'work') {
                setMode('break');
                setTimeLeft(breakMinutes * 60);
                setSessions(s => s + 1);
            } else {
                setMode('work');
                setTimeLeft(workMinutes * 60);
            }
        }
    }, [timeLeft, mode, breakMinutes, workMinutes]);

    const toggle = () => setIsActive(!isActive);

    return { mode, timeLeft, isActive, sessions, toggle, reset, setCustomWorkMinutes, workMinutes, breakMinutes };
};


interface NavigationBarProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const navItems: { view: View; label: string; icon: React.FC<React.SVGProps<SVGSVGElement>>; isPomodoro?: boolean }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: HomeIcon },
  { view: 'circles', label: 'Circles', icon: CirclesIcon },
  // 'pomodoro' will be handled as a special interactive component, not a simple navigation link
  { view: 'ai-buddy', label: 'AI Buddy', icon: SparklesIcon },
  { view: 'flashcards', label: 'Flashcards', icon: CardsIcon },
];

const NavigationBar: React.FC<NavigationBarProps> = ({ activeView, onNavigate }) => {
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, translateX: 0 });
  const navRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<View, HTMLButtonElement | null>>({} as Record<View, HTMLButtonElement | null>);

  const {
    mode,
    timeLeft,
    isActive,
    toggle,
    reset,
    setCustomWorkMinutes,
    workMinutes,
    breakMinutes // <-- Correctly destructured here
  } = usePomodoro();

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // Calculate total time for the current mode, for accurate progress calculation
  const currentTotalTime = mode === 'work' ? workMinutes * 60 : breakMinutes * 60;
  const progress = isActive && currentTotalTime > 0 ? ((currentTotalTime - timeLeft) / currentTotalTime) * 100 : 0;
  
  // Fill from left to right as time passes (progress from 0 to 100%)
  const fillWidth = isActive ? `${progress}%` : '0%'; 

  useEffect(() => {
    const isStudying = isActive && mode === 'work';
    presenceService.updatePresence(currentUser.id, { isStudying });

    // When component unmounts, ensure studying status is set to false
    return () => {
        presenceService.updatePresence(currentUser.id, { isStudying: false });
    };
  }, [isActive, mode]);


  const debounce = (func: (...args: any[]) => void, delay: number) => {
    let timeout: ReturnType<typeof setTimeout>;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), delay);
    };
  };

  const calculateIndicatorPosition = useCallback(() => {
    if (navRef.current) {
      const activeButton = buttonRefs.current[activeView];
      if (activeButton) {
        const parentRect = navRef.current.getBoundingClientRect();
        const buttonRect = activeButton.getBoundingClientRect();

        const translateX = buttonRect.left - parentRect.left;

        setIndicatorStyle({
          width: buttonRect.width,
          translateX: translateX,
        });
      }
    }
  }, [activeView]);

  useEffect(() => {
    // Recalculate indicator position on component mount and activeView change
    const animationFrame = requestAnimationFrame(() => calculateIndicatorPosition());
    return () => cancelAnimationFrame(animationFrame);
  }, [activeView, calculateIndicatorPosition]);

  useEffect(() => {
    const debouncedRecalculate = debounce(calculateIndicatorPosition, 100);
    window.addEventListener('resize', debouncedRecalculate);
    return () => window.removeEventListener('resize', debouncedRecalculate);
  }, [calculateIndicatorPosition]);

  const baseButtonClasses = "flex items-center px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200 ease-out z-10 relative";

  // Define focus time options
  const focusTimeOptions = [5, 15, 25, 45, 60];

  return (
    <header className="hidden md:block fixed top-4 left-0 right-0 z-50 max-w-5xl mx-auto px-4 sm:px-6">
      <nav className="flex items-center justify-between h-14 p-2 pl-6 rounded-full
                      bg-mint-green/80 dark:bg-gray-800/80
                      backdrop-blur-md shadow-xl
                      ring-1 ring-white/20 dark:ring-white/5 relative overflow-hidden"> {/* Ensure relative and overflow-hidden */}

        {/* Navbar Fill Animation Layer */}
        <div
          className="absolute inset-0 bg-mint-green/30 dark:bg-mint-green/20 transition-all duration-1000 ease-linear rounded-full"
          style={{ width: fillWidth }}
        ></div>


        <div className="flex items-center z-20"> {/* Increased z-index for content */}
          <h1 className="text-xl font-extrabold text-white dark:text-mint-green mr-6">StudyCircle</h1>

          <div ref={navRef} className="flex space-x-1 p-1 relative rounded-full z-20"> {/* Increased z-index for nav buttons */}

            {/* GLIDING INDICATOR */}
            <div
              style={{
                width: indicatorStyle.width,
                transform: `translateX(${indicatorStyle.translateX}px)`,
              }}
              className={`absolute top-0 bottom-0 rounded-full
                         bg-white dark:bg-mint-green shadow-lg
                         transition-transform duration-500 ease-in-out z-10`} // Reduced z-index, but still above fill
            />

            {/* NAV BUTTONS */}
            {navItems.map((item) => (
              <button
                key={item.view}
                ref={el => buttonRefs.current[item.view] = el}
                onClick={() => onNavigate(item.view)}
                className={`${baseButtonClasses} ${activeView === item.view ? 'text-mint-green dark:text-gray-900' : 'text-gray-700 dark:text-gray-200 hover:text-white dark:hover:text-white'} z-20`}
              >
                <item.icon className={`w-5 h-5 mr-2`} />
                <span>{item.label}</span>
              </button>
            ))}

            {/* Pomodoro Timer in Navbar */}
            <div className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-full relative z-20
                            text-gray-700 dark:text-gray-200">
              <TimerIcon className="w-5 h-5" />
              <div className="relative group">
                <button
                  onClick={toggle}
                  className="flex items-center space-x-1 p-1 rounded-full hover:bg-white/20 dark:hover:bg-gray-700/20 transition-colors"
                  aria-label={isActive ? 'Pause Pomodoro' : 'Start Pomodoro'}
                >
                  <span className="font-bold">
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                  </span>
                  {isActive ? (
                    <PauseIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                  ) : (
                    <PlayIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                  )}
                </button>
                {/* Time selection dropdown */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-28 bg-white dark:bg-gray-700 rounded-md shadow-lg py-1 z-50
                                opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top">
                  {focusTimeOptions.map(option => (
                    <button
                      key={option}
                      onClick={() => setCustomWorkMinutes(option)}
                      className={`block w-full text-left px-4 py-2 text-sm
                                  ${workMinutes === option && !isActive
                                    ? 'bg-mint-green text-white dark:bg-mint-green dark:text-gray-900'
                                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'}
                                  ${isActive ? 'cursor-not-allowed opacity-50' : ''}`}
                      disabled={isActive}
                    >
                      {option} min
                    </button>
                  ))}
                  <hr className="my-1 border-gray-200 dark:border-gray-600" />
                  <button
                      onClick={reset}
                      className="flex items-center justify-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                  >
                      <ResetIcon className="w-4 h-4 mr-1" /> Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3 z-20"> {/* Increased z-index for user profile */}
          <button
            title="User Profile"
            onClick={() => { /* Placeholder for opening ProfileModal */ }}
            className="p-2 rounded-full text-white bg-mint-green dark:bg-gray-700 dark:text-mint-green transition duration-200 hover:scale-105"
          >
            <UserIcon className="w-6 h-6" />
          </button>
        </div>
      </nav>
    </header>
  );
};

export default NavigationBar;