import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { Calendar, Clock } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Goal } from '@/types/goal';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';
import { formatDate, getDaysRemaining } from '@/utils/helpers';
import { getCategoryById } from '@/mocks/categories';

interface GoalCardProps {
  goal: Goal;
  onPress: (goal: Goal) => void;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, onPress }) => {
  const { colors } = useThemeStore();
  const category = getCategoryById(goal.category);
  const daysRemaining = getDaysRemaining(goal.endDate);
  
  // Determine badge variant based on priority
  const getPriorityBadgeVariant = () => {
    switch (goal.priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
      default:
        return 'default';
    }
  };
  
  // Determine badge variant based on status
  const getStatusBadgeVariant = () => {
    switch (goal.status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'warning';
      case 'not_started':
      default:
        return 'default';
    }
  };
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  return (
    <Card 
      style={styles.card} 
      onPress={() => onPress(goal)}
      elevated={true}
    >
      <View style={styles.header}>
        <Badge 
          label={category.name}
          variant="default"
          style={{ backgroundColor: category.color + '20' }}
          textStyle={{ color: category.color }}
        />
        <Badge 
          label={goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)}
          variant={getPriorityBadgeVariant()}
          size="sm"
        />
      </View>
      
      <Text 
        style={[styles.title, { color: colors.text }]}
        numberOfLines={2}
      >
        {goal.title}
      </Text>
      
      {goal.description ? (
        <Text 
          style={[styles.description, { color: colors.subtext }]}
          numberOfLines={2}
        >
          {goal.description}
        </Text>
      ) : null}
      
      <View style={styles.progressContainer}>
        <ProgressBar 
          progress={goal.progress} 
          color={category.color}
          gradient={true}
        />
        <Text style={[styles.progressText, { color: colors.subtext }]}>
          {goal.progress}%
        </Text>
      </View>
      
      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Calendar size={16} color={colors.subtext} />
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            {formatDate(goal.startDate)}
          </Text>
        </View>
        
        {daysRemaining !== null && (
          <View style={styles.footerItem}>
            <Clock size={16} color={colors.subtext} />
            <Text 
              style={[
                styles.footerText, 
                { 
                  color: daysRemaining < 0 
                    ? colors.secondary 
                    : daysRemaining < 7 
                      ? colors.warning 
                      : colors.subtext 
                }
              ]}
            >
              {daysRemaining < 0 
                ? `${Math.abs(daysRemaining)} days overdue` 
                : daysRemaining === 0 
                  ? 'Due today' 
                  : `${daysRemaining} days left`}
            </Text>
          </View>
        )}
      </View>
      
      <Badge 
        label={formatStatus(goal.status)}
        variant={getStatusBadgeVariant()}
        size="sm"
        style={styles.statusBadge}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.xs,
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold as any,
    marginBottom: SPACING.xs,
  },
  description: {
    fontSize: FONTS.sizes.md,
    marginBottom: SPACING.md,
    lineHeight: 22,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  progressText: {
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.sm,
    fontWeight: FONTS.weights.medium as any,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  footerText: {
    fontSize: FONTS.sizes.xs,
    marginLeft: 4,
  },
  statusBadge: {
    alignSelf: 'flex-start',
  },
});