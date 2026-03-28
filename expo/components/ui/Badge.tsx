import React from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';

type BadgeVariant = 'default' | 'outline' | 'success' | 'warning' | 'error' | 'gradient';
type BadgeSize = 'xs' | 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  gradientColors?: [string, string];
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
  icon,
  style,
  textStyle,
  gradientColors,
}) => {
  const { colors } = useThemeStore();
  
  // Get badge styles based on variant and size
  const getBadgeStyles = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: 100,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    };
    
    // Size variations
    switch (size) {
      case 'xs':
        baseStyle.paddingVertical = 1;
        baseStyle.paddingHorizontal = SPACING.xs / 2;
        break;
      case 'sm':
        baseStyle.paddingVertical = 2;
        baseStyle.paddingHorizontal = SPACING.xs;
        break;
      case 'md':
      default:
        baseStyle.paddingVertical = 4;
        baseStyle.paddingHorizontal = SPACING.sm;
    }
    
    // Variant styles
    switch (variant) {
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.primary,
        };
      case 'success':
        return {
          ...baseStyle,
          backgroundColor: colors.success + '20', // 20% opacity
        };
      case 'warning':
        return {
          ...baseStyle,
          backgroundColor: colors.warning + '20',
        };
      case 'error':
        return {
          ...baseStyle,
          backgroundColor: colors.secondary + '20',
        };
      case 'gradient':
        return {
          ...baseStyle,
          // Gradient is applied separately
        };
      case 'default':
      default:
        return {
          ...baseStyle,
          backgroundColor: colors.primary + '20',
        };
    }
  };
  
  // Get text styles based on variant and size
  const getTextStyles = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontWeight: FONTS.weights.medium as TextStyle['fontWeight'],
    };
    
    // Size variations
    switch (size) {
      case 'xs':
        baseStyle.fontSize = FONTS.sizes.xxs;
        break;
      case 'sm':
        baseStyle.fontSize = FONTS.sizes.xs;
        break;
      case 'md':
      default:
        baseStyle.fontSize = FONTS.sizes.sm;
    }
    
    // Variant styles
    switch (variant) {
      case 'outline':
        return {
          ...baseStyle,
          color: colors.primary,
        };
      case 'success':
        return {
          ...baseStyle,
          color: colors.success,
        };
      case 'warning':
        return {
          ...baseStyle,
          color: colors.warning,
        };
      case 'error':
        return {
          ...baseStyle,
          color: colors.secondary,
        };
      case 'gradient':
        return {
          ...baseStyle,
          color: '#FFFFFF',
        };
      case 'default':
      default:
        return {
          ...baseStyle,
          color: colors.primary,
        };
    }
  };
  
  if (variant === 'gradient') {
    // Ensure colors is a tuple with at least two elements
    const defaultGradientColors: [string, string] = [colors.primary, colors.secondary];
    const gradientColorsArray = gradientColors || defaultGradientColors;
      
    return (
      <LinearGradient
        colors={gradientColorsArray}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[getBadgeStyles(), style]}
      >
        {icon && <View style={styles.iconContainer}>{icon}</View>}
        <Text style={[getTextStyles(), textStyle]}>{label}</Text>
      </LinearGradient>
    );
  }
  
  return (
    <View style={[getBadgeStyles(), style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[getTextStyles(), textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    marginRight: 4,
  },
});