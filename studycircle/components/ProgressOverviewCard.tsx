import React from 'react';

interface ProgressOverviewCardProps {
    totalTasksCompleted: number;
    totalTasks: number;
    hoursLoggedThisWeek: number;
    upcomingDeadlines: number;
}

const ProgressOverviewCard: React.FC<ProgressOverviewCardProps> = ({
    totalTasksCompleted,
    totalTasks,
    hoursLoggedThisWeek,
    upcomingDeadlines,
}) => {
    const percentage = totalTasks === 0 ? 0 : Math.round((totalTasksCompleted / totalTasks) * 100);

    // Dynamic Tailwind CSS for the progress ring
    const conicGradientStyle = {
        background: `conic-gradient(#34D399 0% ${percentage}%, #E5E7EB ${percentage}% 100%)`,
    } as React.CSSProperties;

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg relative h-full flex flex-col justify-between">
            <div>
                <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">Progress Overview</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{percentage}% of Weekly Tasks Completed</p>
            </div>

            <div className="flex flex-col items-center justify-center gap-6 mt-4 flex-grow">
                {/* Progress Circle (Tailwind CSS Conic Gradient) */}
                <div className="w-32 h-32 rounded-full flex items-center justify-center" style={conicGradientStyle}>
                    <div className="w-28 h-28 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                        <span className="text-2xl font-bold text-gray-800 dark:text-white">{percentage}%</span>
                    </div>
                </div>

                <div className="flex justify-around w-full text-center mt-4">
                    <div>
                        <p className="text-xl font-bold text-gray-800 dark:text-white">{hoursLoggedThisWeek}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Hours Logged</p>
                    </div>
                    <div className="border-l border-gray-200 dark:border-gray-700 mx-4"></div>
                    <div>
                        <p className="text-xl font-bold text-gray-800 dark:text-white">{upcomingDeadlines}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Upcoming Deadlines</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgressOverviewCard;
