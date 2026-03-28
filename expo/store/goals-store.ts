import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal, GoalCategory, GoalPriority, GoalStatus, Milestone } from '@/types/goal';
import { mockGoals } from '@/mocks/goals';
import { generateId } from '@/utils/helpers';

interface GoalsState {
  goals: Goal[];
  isFirstLaunch: boolean;
  isLoading: boolean;
  
  // Actions
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  
  // Milestone actions
  addMilestone: (goalId: string, title: string) => void;
  updateMilestone: (goalId: string, milestoneId: string, updates: Partial<Milestone>) => void;
  deleteMilestone: (goalId: string, milestoneId: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  
  // Status actions
  setGoalStatus: (id: string, status: GoalStatus) => void;
  
  // First launch
  setFirstLaunchComplete: () => void;
  
  // Filtering
  getGoalsByCategory: (category: GoalCategory) => Goal[];
  getGoalsByStatus: (status: GoalStatus) => Goal[];
  getGoalsByPriority: (priority: GoalPriority) => Goal[];
  
  // Reminders
  updateGoalReminder: (id: string, reminderDays: number[] | undefined, reminderTime: string | undefined) => void;
  
  // Loading state
  setIsLoading: (isLoading: boolean) => void;
  
  // Clear all data
  clearAllData: () => void;
}

export const useGoalsStore = create<GoalsState>()(
  persist(
    (set, get) => ({
      goals: [],
      isFirstLaunch: true,
      isLoading: false,
      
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
          goals: state.goals.filter(goal => goal.id !== id)
        }));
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
      
      getGoalsByCategory: (category) => {
        return get().goals.filter(goal => goal.category === category);
      },
      
      getGoalsByStatus: (status) => {
        return get().goals.filter(goal => goal.status === status);
      },
      
      getGoalsByPriority: (priority) => {
        return get().goals.filter(goal => goal.priority === priority);
      },
      
      clearAllData: () => {
        set({ goals: [] });
      },
    }),
    {
      name: 'goals-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);