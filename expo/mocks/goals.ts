import { Goal, GoalCategory, GoalPriority, GoalStatus } from '@/types/goal';
import { generateId } from '@/utils/helpers';

// Helper to create a goal with default values
const createGoal = (
  title: string,
  description: string,
  category: GoalCategory,
  priority: GoalPriority,
  status: GoalStatus,
  progress: number,
  startDate: string,
  endDate?: string,
  milestones: { title: string; completed: boolean }[] = []
): Goal => {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    title,
    description,
    category,
    priority,
    status,
    progress,
    startDate,
    endDate,
    milestones: milestones.map(m => ({
      id: generateId(),
      title: m.title,
      completed: m.completed,
      createdAt: now,
      completedAt: m.completed ? now : undefined,
    })),
    createdAt: now,
    updatedAt: now,
    completedAt: status === 'completed' ? now : undefined,
  };
};

export const mockGoals: Goal[] = [
  createGoal(
    'Run a marathon',
    'Train and complete a full marathon',
    'fitness',
    'high',
    'in_progress',
    65,
    '2023-01-01',
    '2023-12-31',
    [
      { title: 'Run 5km without stopping', completed: true },
      { title: 'Run 10km under 60 minutes', completed: true },
      { title: 'Complete a half marathon', completed: false },
      { title: 'Train 4 times per week', completed: false },
    ]
  ),
  createGoal(
    'Learn React Native',
    'Become proficient in React Native development',
    'education',
    'high',
    'in_progress',
    40,
    '2023-02-15',
    '2023-08-15',
    [
      { title: 'Complete basic tutorial', completed: true },
      { title: 'Build a simple app', completed: true },
      { title: 'Learn navigation', completed: false },
      { title: 'Master state management', completed: false },
      { title: 'Publish an app to stores', completed: false },
    ]
  ),
  createGoal(
    'Save for vacation',
    'Save $3000 for summer vacation',
    'finance',
    'medium',
    'in_progress',
    30,
    '2023-01-01',
    '2023-06-30',
    [
      { title: 'Create a budget', completed: true },
      { title: 'Save $500', completed: true },
      { title: 'Save $1500', completed: false },
      { title: 'Save $3000', completed: false },
    ]
  ),
  createGoal(
    'Read 12 books this year',
    'Read one book per month for the entire year',
    'personal',
    'medium',
    'in_progress',
    25,
    '2023-01-01',
    '2023-12-31',
    [
      { title: 'January book', completed: true },
      { title: 'February book', completed: true },
      { title: 'March book', completed: true },
      { title: 'April book', completed: false },
      { title: 'May book', completed: false },
    ]
  ),
  createGoal(
    'Get promoted at work',
    'Achieve a promotion to senior position',
    'professional',
    'high',
    'not_started',
    0,
    '2023-04-01',
    '2023-12-31',
    [
      { title: 'Update resume', completed: false },
      { title: 'Complete leadership training', completed: false },
      { title: 'Take on additional responsibilities', completed: false },
      { title: 'Request performance review', completed: false },
    ]
  ),
  createGoal(
    'Learn to play guitar',
    'Be able to play 5 songs from start to finish',
    'creative',
    'low',
    'in_progress',
    15,
    '2023-03-15',
    '2023-09-15',
    [
      { title: 'Learn basic chords', completed: true },
      { title: 'Practice 30 minutes daily', completed: false },
      { title: 'Learn first song', completed: false },
      { title: 'Learn strumming patterns', completed: false },
    ]
  ),
  createGoal(
    'Meditate daily',
    'Establish a daily meditation practice',
    'health',
    'medium',
    'in_progress',
    50,
    '2023-01-01',
    '2023-12-31',
    [
      { title: 'Research meditation techniques', completed: true },
      { title: 'Meditate 5 minutes daily', completed: true },
      { title: 'Meditate 15 minutes daily', completed: false },
      { title: 'Join meditation group', completed: false },
    ]
  ),
  createGoal(
    'Visit Japan',
    'Plan and execute a 2-week trip to Japan',
    'travel',
    'medium',
    'not_started',
    0,
    '2023-06-01',
    '2024-05-31',
    [
      { title: 'Research destinations', completed: false },
      { title: 'Save travel funds', completed: false },
      { title: 'Book flights', completed: false },
      { title: 'Book accommodations', completed: false },
      { title: 'Create itinerary', completed: false },
    ]
  ),
];