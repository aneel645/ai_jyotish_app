export type GoalCategory = 'personal' | 'work' | 'health' | 'finance' | 'education' | 'social' | 'other';
export type GoalPriority = 'low' | 'medium' | 'high';
export type GoalStatus = 'not_started' | 'in_progress' | 'completed';

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  archivedAt?: string;
  milestones: Milestone[];
  reminderDays?: number[];
  reminderTime?: string;
}

export interface GoalWithAnalytics extends Goal {
  analytics: {
    completionTime: number | null;
    milestoneCompletionRate: number;
    isArchived: boolean;
    daysSinceCreation: number;
  };
}