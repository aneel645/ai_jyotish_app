import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
}) => {
  const { colors } = useThemeStore();
  
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.subtext }]}>
          {title}
        </Text>
        {icon && (
          <View 
            style={[
              styles.iconContainer, 
              { backgroundColor: color ? color + '20' : colors.primary + '20' }
            ]}
          >
            {icon}
          </View>
        )}
      </View>
      
      <Text 
        style={[
          styles.value, 
          { 
            color: color || colors.text,
          }
        ]}
      >
        {value}
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: SPACING.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.sizes.sm,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold as any,
  },
});