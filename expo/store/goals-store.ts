import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal, GoalCategory, GoalPriority, GoalStatus, Milestone, GoalWithAnalytics } from '@/types/goal';
import { mockGoals } from '@/mocks/goals';
import { generateId } from '@/utils/helpers';

interface GoalsState {
  goals: Goal[];
  archivedGoals: Goal[];
  isFirstLaunch: boolean;
  isLoading: boolean;
  activeFilters: {
    category?: GoalCategory | null;
    status?: GoalStatus | null;
    priority?: GoalPriority | null;
    search?: string;
  };
  
  // Actions
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  archiveGoal: (id: string) => void;
  restoreGoal: (id: string) => void;
  duplicateGoal: (id: string) => string;
  
  // Milestone actions
  addMilestone: (goalId: string, title: string) => void;
  updateMilestone: (goalId: string, milestoneId: string, updates: Partial<Milestone>) => void;
  deleteMilestone: (goalId: string, milestoneId: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  reorderMilestones: (goalId: string, orderedIds: string[]) => void;
  
  // Status actions
  setGoalStatus: (id: string, status: GoalStatus) => void;
  
  // First launch
  setFirstLaunchComplete: () => void;
  
  // Filtering
  setFilter: (filter: Partial<GoalsState['activeFilters']>) => void;
  clearFilters: () => void;
  getFilteredGoals: () => Goal[];
  
  // Analytics
  getGoalAnalytics: () => GoalWithAnalytics[];
  getCompletionRate: () => number;
  getAverageCompletionTime: () => number | null;
  getCategoryDistribution: () => Record<GoalCategory, number>;
  
  // Reminders
  updateGoalReminder: (id: string, reminderDays: number[] | undefined, reminderTime: string | undefined) => void;
  
  // Loading state
  setIsLoading: (isLoading: boolean) => void;
  
  // Data management
  clearAllData: () => void;
  importGoals: (goals: Goal[]) => void;
  exportGoals: () => Goal[];
}

export const useGoalsStore = create<GoalsState>()(
  persist(
    (set, get) => ({
      goals: [],
      archivedGoals: [],
      isFirstLaunch: true,
      isLoading: false,
      activeFilters: {},
      
      setIsLoading: (isLoading) => {
        set({ isLoading });
      },
      
      addGoal: (goalData) => {
        const now = new Date().toISOString();
        const newGoal: Goal = {
          id: generateId(),
          ...goalData,
          createdAt: now,
          updatedAt: now,
        };
        
        set(state => ({
          goals: [...state.goals, newGoal]
        }));
        
        return newGoal.id;
      },
      
      updateGoal: (id, updates) => {
        set(state => ({
          goals: state.goals.map(goal => 
            goal.id === id 
              ? { 
                  ...goal, 
                  ...updates, 
                  updatedAt: new Date().toISOString(),
                  // If status is being updated to completed, set completedAt
                  completedAt: updates.status === 'completed' 
                    ? new Date().toISOString() 
                    : goal.completedAt
                } 
              : goal
          )
        }));
      },
      
      deleteGoal: (id) => {
        set(state => ({
          goals: state.goals.filter(goal => goal.id !== id),
          archivedGoals: state.archivedGoals.filter(goal => goal.id !== id)
        }));
      },
      
      archiveGoal: (id) => {
        const goalToArchive = get().goals.find(goal => goal.id === id);
        if (!goalToArchive) return;
        
        set(state => ({
          goals: state.goals.filter(goal => goal.id !== id),
          archivedGoals: [...state.archivedGoals, {
            ...goalToArchive,
            updatedAt: new Date().toISOString(),
            archivedAt: new Date().toISOString()
          }]
        }));
      },
      
      restoreGoal: (id) => {
        const goalToRestore = get().archivedGoals.find(goal => goal.id === id);
        if (!goalToRestore) return;
        
        set(state => ({
          archivedGoals: state.archivedGoals.filter(goal => goal.id !== id),
          goals: [...state.goals, {
            ...goalToRestore,
            updatedAt: new Date().toISOString(),
            archivedAt: undefined
          }]
        }));
      },
      
      duplicateGoal: (id) => {
        const goalToDuplicate = get().goals.find(goal => goal.id === id);
        if (!goalToDuplicate) return '';
        
        const now = new Date().toISOString();
        const newGoal: Goal = {
          ...goalToDuplicate,
          id: generateId(),
          title: `${goalToDuplicate.title} (Copy)`,
          status: 'not_started',
          progress: 0,
          completedAt: undefined,
          createdAt: now,
          updatedAt: now,
          milestones: goalToDuplicate.milestones.map(milestone => ({
            ...milestone,
            id: generateId(),
            completed: false,
            completedAt: undefined,
            createdAt: now
          }))
        };
        
        set(state => ({
          goals: [...state.goals, newGoal]
        }));
        
        return newGoal.id;
      },
      
      addMilestone: (goalId, title) => {
        const now = new Date().toISOString();
        const newMilestone: Milestone = {
          id: generateId(),
          title,
          completed: false,
          createdAt: now,
        };
        
        set(state => ({
          goals: state.goals.map(goal => 
            goal.id === goalId 
              ? { 
                  ...goal, 
                  milestones: [...goal.milestones, newMilestone],
                  updatedAt: now
                } 
              : goal
          )
        }));
      },
      
      updateMilestone: (goalId, milestoneId, updates) => {
        const now = new Date().toISOString();
        
        set(state => ({
          goals: state.goals.map(goal => 
            goal.id === goalId 
              ? { 
                  ...goal, 
                  milestones: goal.milestones.map(milestone => 
                    milestone.id === milestoneId 
                      ? { 
                          ...milestone, 
                          ...updates,
                          // If completed status is being updated, set completedAt
                          completedAt: updates.completed !== undefined
                            ? (updates.completed ? now : undefined)
                            : milestone.completedAt
                        } 
                      : milestone
                  ),
                  updatedAt: now
                } 
              : goal
          )
        }));
        
        // Update goal progress based on milestones
        const goal = get().goals.find(g => g.id === goalId);
        if (goal) {
          const totalMilestones = goal.milestones.length;
          const completedMilestones = goal.milestones.filter(m => 
            m.id === milestoneId 
              ? (updates.completed !== undefined ? updates.completed : m.completed)
              : m.completed
          ).length;
          
          const progress = totalMilestones > 0 
            ? Math.round((completedMilestones / totalMilestones) * 100) 
            : 0;
          
          get().updateGoal(goalId, { progress });
        }
      },
      
      deleteMilestone: (goalId, milestoneId) => {
        const goal = get().goals.find(g => g.id === goalId);
        if (!goal) return;
        
        const milestone = goal.milestones.find(m => m.id === milestoneId);
        if (!milestone) return;
        
        set(state => ({
          goals: state.goals.map(goal => 
            goal.id === goalId 
              ? { 
                  ...goal, 
                  milestones: goal.milestones.filter(m => m.id !== milestoneId),
                  updatedAt: new Date().toISOString()
                } 
              : goal
          )
        }));
        
        // Update goal progress after deleting milestone
        const updatedGoal = get().goals.find(g => g.id === goalId);
        if (updatedGoal) {
          const totalMilestones = updatedGoal.milestones.length;
          const completedMilestones = updatedGoal.milestones.filter(m => m.completed).length;
          
          const progress = totalMilestones > 0 
            ? Math.round((completedMilestones / totalMilestones) * 100) 
            : 0;
          
          get().updateGoal(goalId, { progress });
        }
      },
      
      toggleMilestone: (goalId, milestoneId) => {
        const goal = get().goals.find(g => g.id === goalId);
        if (!goal) return;
        
        const milestone = goal.milestones.find(m => m.id === milestoneId);
        if (!milestone) return;
        
        get().updateMilestone(goalId, milestoneId, { completed: !milestone.completed });
      },
      
      reorderMilestones: (goalId, orderedIds) => {
        const goal = get().goals.find(g => g.id === goalId);
        if (!goal) return;
        
        // Create a map of milestones by id for quick lookup
        const milestonesMap = goal.milestones.reduce((acc, milestone) => {
          acc[milestone.id] = milestone;
          return acc;
        }, {} as Record<string, Milestone>);
        
        // Create new ordered array of milestones
        const orderedMilestones = orderedIds
          .map(id => milestonesMap[id])
          .filter(Boolean); // Filter out any undefined values
        
        set(state => ({
          goals: state.goals.map(goal => 
            goal.id === goalId 
              ? { 
                  ...goal, 
                  milestones: orderedMilestones,
                  updatedAt: new Date().toISOString()
                } 
              : goal
          )
        }));
      },
      
      setGoalStatus: (id, status) => {
        const now = new Date().toISOString();
        const updates: Partial<Goal> = { 
          status, 
          updatedAt: now,
        };
        
        // If completing, set completedAt and progress to 100%
        if (status === 'completed') {
          updates.completedAt = now;
          updates.progress = 100;
        }
        
        get().updateGoal(id, updates);
      },
      
      updateGoalReminder: (id, reminderDays, reminderTime) => {
        get().updateGoal(id, { 
          reminderDays, 
          reminderTime,
          updatedAt: new Date().toISOString()
        });
      },
      
      setFirstLaunchComplete: () => {
        set({ 
          isFirstLaunch: false,
          // Add mock goals on first launch
          goals: mockGoals
        });
      },
      
      setFilter: (filter) => {
        set(state => ({
          activeFilters: {
            ...state.activeFilters,
            ...filter
          }
        }));
      },
      
      clearFilters: () => {
        set({ activeFilters: {} });
      },
      
      getFilteredGoals: () => {
        const { goals, activeFilters } = get();
        
        return goals.filter(goal => {
          // Filter by category
          if (activeFilters.category && goal.category !== activeFilters.category) {
            return false;
          }
          
          // Filter by status
          if (activeFilters.status && goal.status !== activeFilters.status) {
            return false;
          }
          
          // Filter by priority
          if (activeFilters.priority && goal.priority !== activeFilters.priority) {
            return false;
          }
          
          // Filter by search term
          if (activeFilters.search && activeFilters.search.trim() !== '') {
            const searchTerm = activeFilters.search.toLowerCase();
            const matchesTitle = goal.title.toLowerCase().includes(searchTerm);
            const matchesDescription = goal.description.toLowerCase().includes(searchTerm);
            const matchesMilestone = goal.milestones.some(m => 
              m.title.toLowerCase().includes(searchTerm)
            );
            
            if (!matchesTitle && !matchesDescription && !matchesMilestone) {
              return false;
            }
          }
          
          return true;
        });
      },
      
      getGoalAnalytics: () => {
        const { goals, archivedGoals } = get();
        const allGoals = [...goals, ...archivedGoals];
        
        return allGoals.map(goal => {
          // Calculate time to completion (if completed)
          let completionTime = null;
          if (goal.completedAt && goal.createdAt) {
            const created = new Date(goal.createdAt).getTime();
            const completed = new Date(goal.completedAt).getTime();
            completionTime = Math.round((completed - created) / (1000 * 60 * 60 * 24)); // in days
          }
          
          // Calculate milestone completion rate
          const totalMilestones = goal.milestones.length;
          const completedMilestones = goal.milestones.filter(m => m.completed).length;
          const milestoneCompletionRate = totalMilestones > 0 
            ? (completedMilestones / totalMilestones) * 100 
            : 0;
          
          return {
            ...goal,
            analytics: {
              completionTime,
              milestoneCompletionRate,
              isArchived: Boolean(goal.archivedAt),
              daysSinceCreation: Math.round(
                (new Date().getTime() - new Date(goal.createdAt).getTime()) / (1000 * 60 * 60 * 24)
              )
            }
          };
        });
      },
      
      getCompletionRate: () => {
        const { goals, archivedGoals } = get();
        const allGoals = [...goals, ...archivedGoals];
        
        if (allGoals.length === 0) return 0;
        
        const completedGoals = allGoals.filter(goal => goal.status === 'completed');
        return (completedGoals.length / allGoals.length) * 100;
      },
      
      getAverageCompletionTime: () => {
        const { goals, archivedGoals } = get();
        const allGoals = [...goals, ...archivedGoals];
        
        const completedGoals = allGoals.filter(
          goal => goal.status === 'completed' && goal.completedAt && goal.createdAt
        );
        
        if (completedGoals.length === 0) return null;
        
        const totalCompletionTime = completedGoals.reduce((total, goal) => {
          const created = new Date(goal.createdAt).getTime();
          const completed = new Date(goal.completedAt!).getTime();
          const days = (completed - created) / (1000 * 60 * 60 * 24);
          return total + days;
        }, 0);
        
        return Math.round(totalCompletionTime / completedGoals.length);
      },
      
      getCategoryDistribution: () => {
        const { goals, archivedGoals } = get();
        const allGoals = [...goals, ...archivedGoals];
        
        const distribution = {} as Record<GoalCategory, number>;
        
        // Initialize all categories with 0
        const categories: GoalCategory[] = [
          'personal', 'work', 'health', 'finance', 'education', 'social', 'other'
        ];
        
        categories.forEach(category => {
          distribution[category] = 0;
        });
        
        // Count goals in each category
        allGoals.forEach(goal => {
          distribution[goal.category]++;
        });
        
        return distribution;
      },
      
      clearAllData: () => {
        set({ 
          goals: [],
          archivedGoals: [],
          activeFilters: {}
        });
      },
      
      importGoals: (goals) => {
        set({ goals });
      },
      
      exportGoals: () => {
        return get().goals;
      }
    }),
    {
      name: 'goals-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);