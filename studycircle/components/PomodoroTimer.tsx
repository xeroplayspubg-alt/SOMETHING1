
import React, { useState, useEffect, useCallback, useRef } from 'react';
import AnimatedCharacter from './AnimatedCharacter';
import { PlayIcon, PauseIcon, ResetIcon } from './icons';
import { presenceService } from '../services/presenceService';
import { currentUser } from '../constants';

const usePomodoro = (workMinutes = 25, breakMinutes = 5) => {
    const [mode, setMode] = useState<'work' | 'break'>('work');
    const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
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

    return { mode, timeLeft, isActive, sessions, toggle, reset };
};

const CircularProgress: React.FC<{ progress: number }> = ({ progress }) => {
    const radius = 80;
    const stroke = 10;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
            <circle
                stroke="currentColor"
                className="text-gray-200 dark:text-gray-700"
                fill="transparent"
                strokeWidth={stroke}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
            />
            <circle
                stroke="currentColor"
                className="text-primary dark:text-mint-green"
                fill="transparent"
                strokeWidth={stroke}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
                strokeLinecap="round"
            />
        </svg>
    );
};

const PomodoroTimer: React.FC = () => {
    const WORK_MINUTES = 25;
    const BREAK_MINUTES = 5;
    const { mode, timeLeft, isActive, sessions, toggle, reset } = usePomodoro(WORK_MINUTES, BREAK_MINUTES);

    const totalTime = mode === 'work' ? WORK_MINUTES * 60 : BREAK_MINUTES * 60;
    const progress = ((totalTime - timeLeft) / totalTime) * 100;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    useEffect(() => {
        const isStudying = isActive && mode === 'work';
        presenceService.updatePresence(currentUser.id, { isStudying });

        // When component unmounts, ensure studying status is set to false
        return () => {
            presenceService.updatePresence(currentUser.id, { isStudying: false });
        };
    }, [isActive, mode]);

    return (
        <div className="flex flex-col items-center justify-center h-full text-center pb-20 md:pb-0">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full">
                <div className="mb-6">
                    <span className={`px-4 py-1 rounded-full text-sm font-semibold ${
                        mode === 'work'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    }`}>
                        {mode === 'work' ? 'Focus Time' : 'Short Break'}
                    </span>
                </div>
                
                <div className="relative w-40 h-40 mx-auto mb-6 flex items-center justify-center">
                    <CircularProgress progress={progress} />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-4xl font-bold text-gray-800 dark:text-white">
                            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                        </span>
                    </div>
                </div>

                <div className="flex justify-center items-center space-x-4 mb-8">
                    <button onClick={reset} className="p-3 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Reset Timer">
                        <ResetIcon className="w-8 h-8 text-gray-500" />
                    </button>
                    <button onClick={toggle} className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform" aria-label={isActive ? 'Pause Timer' : 'Start Timer'}>
                        {isActive ? <PauseIcon className="w-10 h-10" /> : <PlayIcon className="w-10 h-10" />}
                    </button>
                    <div className="w-14">
                        <p className="text-lg font-semibold text-gray-800 dark:text-white">{sessions}</p>
                        <p className="text-xs text-gray-500">Sessions</p>
                    </div>
                </div>
                
                <div className="h-24">
                   <AnimatedCharacter state={mode === 'work' && isActive ? 'studying' : (mode === 'break' && isActive ? 'relaxing' : 'idle')} />
                </div>
            </div>
        </div>
    );
};

export default PomodoroTimer;
