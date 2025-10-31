import type { User, Task, StudyBuddyProfile } from './types';

export const currentUser: User = {
  id: 'user-1',
  name: 'Alex Johnson',
  email: 'alex.j@example.com',
  streakDays: 5,
  totalStudyMinutes: 1240,
  avatarUrl: 'https://i.pravatar.cc/150?u=user-1',
};

export const currentUserProfile: StudyBuddyProfile = {
  id: 'user-1',
  name: 'Alex Johnson',
  subjects: ['Calculus', 'Python', 'Machine Learning'],
  streak: 5,
  activityTime: 'Evening',
  avatarUrl: 'https://i.pravatar.cc/150?u=user-1'
};

export const mockTasks: Task[] = [
  { id: 'task-1', title: 'Review Chapter 3 of Linear Algebra', completed: false },
  { id: 'task-2', title: 'Complete Calculus homework', completed: true },
  { id: 'task-3', title: 'Prepare for Physics lab', completed: false },
  { id: 'task-4', title: 'Start research for History essay', completed: false },
];

export const mockProfiles: StudyBuddyProfile[] = [
  currentUserProfile,
  { id: 'user-2', name: 'Sara Malik', subjects: ['Machine Learning', 'Math'], streak: 5, activityTime: 'Evening', avatarUrl: 'https://i.pravatar.cc/150?u=user-2' },
  { id: 'user-3', name: 'Hamza Khan', subjects: ['Physics', 'Machine Learning'], streak: 3, activityTime: 'Night', avatarUrl: 'https://i.pravatar.cc/150?u=user-3' },
  { id: 'user-4', name: 'Zara Ali', subjects: ['Biology', 'Chemistry'], streak: 7, activityTime: 'Morning', avatarUrl: 'https://i.pravatar.cc/150?u=user-4' },
  { id: 'user-5', name: 'David Chen', subjects: ['History', 'Literature'], streak: 12, activityTime: 'Afternoon', avatarUrl: 'https://i.pravatar.cc/150?u=user-5' },
  { id: 'user-6', name: 'Emily White', subjects: ['Math', 'Physics'], streak: 2, activityTime: 'Evening', avatarUrl: 'https://i.pravatar.cc/150?u=user-6' },
  { id: 'user-7', name: 'Michael Brown', subjects: ['Machine Learning', 'Computer Science', 'Python'], streak: 10, activityTime: 'Night', avatarUrl: 'https://i.pravatar.cc/150?u=user-7' },
];