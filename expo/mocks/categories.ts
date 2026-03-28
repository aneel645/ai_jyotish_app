import { GoalCategory } from '@/types/goal';
import { 
  Briefcase, 
  GraduationCap, 
  Dumbbell, 
  Heart, 
  DollarSign, 
  Users, 
  Palette, 
  Plane, 
  User, 
  MoreHorizontal 
} from 'lucide-react-native';

export interface CategoryInfo {
  id: GoalCategory;
  name: string;
  icon: any;
  color: string;
}

export const categories: CategoryInfo[] = [
  {
    id: 'personal',
    name: 'Personal',
    icon: User,
    color: '#4E6AF3', // Blue
  },
  {
    id: 'professional',
    name: 'Professional',
    icon: Briefcase,
    color: '#F97066', // Coral
  },
  {
    id: 'education',
    name: 'Education',
    icon: GraduationCap,
    color: '#8B5CF6', // Purple
  },
  {
    id: 'fitness',
    name: 'Fitness',
    icon: Dumbbell,
    color: '#10B981', // Green
  },
  {
    id: 'health',
    name: 'Health',
    icon: Heart,
    color: '#EC4899', // Pink
  },
  {
    id: 'finance',
    name: 'Finance',
    icon: DollarSign,
    color: '#F59E0B', // Amber
  },
  {
    id: 'social',
    name: 'Social',
    icon: Users,
    color: '#3B82F6', // Blue
  },
  {
    id: 'creative',
    name: 'Creative',
    icon: Palette,
    color: '#6366F1', // Indigo
  },
  {
    id: 'travel',
    name: 'Travel',
    icon: Plane,
    color: '#0EA5E9', // Sky
  },
  {
    id: 'other',
    name: 'Other',
    icon: MoreHorizontal,
    color: '#71767A', // Gray
  },
];

export const getCategoryById = (id: GoalCategory): CategoryInfo => {
  return categories.find(cat => cat.id === id) || categories[categories.length - 1];
};