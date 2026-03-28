export type GoalCategory = 
  | 'personal'
  | 'professional'
  | 'education'
  | 'fitness'
  | 'finance'
  | 'health'
  | 'social'
  | 'creative'
  | 'travel'
  | 'other';

export type GoalPriority = 'low' | 'medium' | 'high';

export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'archived';

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number; // 0-100
  startDate: string;
  endDate?: string;
  milestones: Milestone[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  reminderDays?: number[]; // 0-6 for days of week
  reminderTime?: string; // HH:MM format
  color?: string; // Optional custom color
}

export interface GoalStats {
  totalGoals: number;
  completedGoals: number;
  inProgressGoals: number;
  notStartedGoals: number;
  completionRate: number; // percentage
  categoryBreakdown: Record<GoalCategory, number>;
}