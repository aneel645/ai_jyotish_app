import React from 'react';
import { 
  StyleSheet, 
  View, 
  ViewStyle, 
  StyleProp,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { SPACING } from '@/constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  padding?: boolean;
  gradient?: boolean;
  gradientColors?: string[];
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  padding = true,
  gradient = false,
  gradientColors,
  elevated = true,
}) => {
  const { colors, shadows } = useThemeStore();
  
  const cardStyle: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: padding ? SPACING.md : 0,
    borderWidth: 1,
    borderColor: colors.border,
    ...(elevated ? shadows.medium : {}),
  };
  
  const renderContent = () => {
    if (gradient) {
      // Fix: Ensure colors is a tuple with at least two elements
      const defaultGradientColors: [string, string] = [colors.primary + '20', colors.secondary + '10'];
      const gradientColorsArray = gradientColors && gradientColors.length >= 2 
        ? [gradientColors[0], gradientColors[1]] as [string, string]
        : defaultGradientColors;
        
      return (
        <LinearGradient
          colors={gradientColorsArray}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradient, { borderRadius: 16 }]}
        >
          {children}
        </LinearGradient>
      );
    }
    return children;
  };
  
  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyle, style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {renderContent()}
      </TouchableOpacity>
    );
  }
  
  return (
    <View style={[cardStyle, style]}>
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    overflow: 'hidden',
  },
});