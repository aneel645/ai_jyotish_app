import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  style?: StyleProp<ViewStyle>;
  color?: string;
  animated?: boolean;
  gradient?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 8,
  style,
  color,
  animated = false,
  gradient = false,
}) => {
  const { colors } = useThemeStore();
  
  // Ensure progress is between 0-100
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  
  const renderProgress = () => {
    if (gradient) {
      return (
        <LinearGradient
          colors={[color || colors.primary, color ? color + '80' : colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.progress,
            { width: `${clampedProgress}%` }
          ]}
        />
      );
    }
    
    return (
      <View 
        style={[
          styles.progress, 
          { 
            width: `${clampedProgress}%`,
            backgroundColor: color || colors.primary,
          }
        ]} 
      />
    );
  };
  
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
      {renderProgress()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 100,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: 100,
  },
});