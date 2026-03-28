import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { CategoryInfo } from '@/mocks/categories';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';

interface CategoryPillProps {
  category: CategoryInfo;
  selected: boolean;
  onPress: () => void;
}

export const CategoryPill: React.FC<CategoryPillProps> = ({
  category,
  selected,
  onPress,
}) => {
  const { colors } = useThemeStore();
  const Icon = category.icon;
  
  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: selected 
            ? category.color + '20' 
            : colors.card,
          borderColor: selected 
            ? category.color 
            : colors.border,
        }
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Icon 
        size={16} 
        color={selected ? category.color : colors.subtext} 
        style={styles.icon}
      />
      <Text 
        style={[
          styles.text,
          {
            color: selected ? category.color : colors.text,
            fontWeight: selected ? FONTS.weights.semibold : FONTS.weights.regular,
          } as any
        ]}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: 100,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontSize: FONTS.sizes.sm,
  },
});