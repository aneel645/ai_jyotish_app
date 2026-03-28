import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { Milestone } from '@/types/goal';
import { Checkbox } from '@/components/ui/Checkbox';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';
import { formatDate } from '@/utils/helpers';

interface MilestoneItemProps {
  milestone: Milestone;
  onToggle: () => void;
  onDelete: () => void;
}

export const MilestoneItem: React.FC<MilestoneItemProps> = ({
  milestone,
  onToggle,
  onDelete,
}) => {
  const { colors } = useThemeStore();
  
  return (
    <View style={styles.container}>
      <View style={styles.checkboxContainer}>
        <Checkbox
          checked={milestone.completed}
          onToggle={onToggle}
        />
      </View>
      
      <View style={styles.contentContainer}>
        <Text 
          style={[
            styles.title, 
            { 
              color: colors.text,
              textDecorationLine: milestone.completed ? 'line-through' : 'none',
              opacity: milestone.completed ? 0.7 : 1,
            }
          ]}
        >
          {milestone.title}
        </Text>
        
        {milestone.completed && milestone.completedAt && (
          <Text style={[styles.date, { color: colors.subtext }]}>
            Completed on {formatDate(milestone.completedAt)}
          </Text>
        )}
      </View>
      
      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={onDelete}
        hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
      >
        <Trash2 size={16} color={colors.secondary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  checkboxContainer: {
    marginRight: SPACING.sm,
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
  },
  date: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  deleteButton: {
    padding: SPACING.xs,
  },
});