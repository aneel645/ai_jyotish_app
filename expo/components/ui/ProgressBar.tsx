import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { useThemeStore } from '@/store/theme-store';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  style?: StyleProp<ViewStyle>;
  color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 8,
  style,
  color,
}) => {
  const { colors } = useThemeStore();
  
  // Ensure progress is between 0-100
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  
  return (
    <View 
      style={[
        styles.container, 
        { 
          height, 
          backgroundColor: colors.progressBg,
        },
        style
      ]}
    >
      <View 
        style={[
          styles.progress, 
          { 
            width: `${clampedProgress}%`,
            backgroundColor: color || colors.primary,
          }
        ]} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
  },
});