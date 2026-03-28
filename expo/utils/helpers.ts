import { Platform } from 'react-native';
import { Goal, GoalStats } from '@/types/goal';

// Generate a unique ID
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};

// Format date to display
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// Calculate days remaining until a deadline
export const getDaysRemaining = (endDate?: string): number | null => {
  if (!endDate) return null;
  
  const end = new Date(endDate);
  const now = new Date();
  
  // Reset time to compare just dates
  end.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

// Calculate goal statistics
export const calculateGoalStats = (goals: Goal[]): GoalStats => {
  const totalGoals = goals.length;
  const completedGoals = goals.filter(g => g.status === 'completed').length;
  const inProgressGoals = goals.filter(g => g.status === 'in_progress').length;
  const notStartedGoals = goals.filter(g => g.status === 'not_started').length;
  
  // Calculate completion rate
  const completionRate = totalGoals > 0 
    ? Math.round((completedGoals / totalGoals) * 100) 
    : 0;
  
  // Calculate category breakdown
  const categoryBreakdown = goals.reduce((acc, goal) => {
    acc[goal.category] = (acc[goal.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    totalGoals,
    completedGoals,
    inProgressGoals,
    notStartedGoals,
    completionRate,
    categoryBreakdown,
  };
};

// Check if platform is web
export const isWeb = Platform.OS === 'web';

// Format priority for display
export const formatPriority = (priority: string): string => {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
};

// Calculate progress percentage based on milestones
export const calculateProgress = (goal: Goal): number => {
  if (goal.milestones.length === 0) return goal.progress;
  
  const completedMilestones = goal.milestones.filter(m => m.completed).length;
  return Math.round((completedMilestones / goal.milestones.length) * 100);
};