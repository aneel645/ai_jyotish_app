import React from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'default',
  style,
  textStyle,
  icon,
}) => {
  const { colors } = useThemeStore();

  const getBadgeStyles = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      paddingVertical: SPACING.xs,
      paddingHorizontal: SPACING.sm,
      borderRadius: 16,
      flexDirection: 'row',
      alignItems: 'center',
    };

    switch (variant) {
      case 'success':
        return {
          ...baseStyle,
          backgroundColor: colors.success + '20',
          borderColor: colors.success + '50',
          borderWidth: 1,
        };
      case 'warning':
        return {
          ...baseStyle,
          backgroundColor: colors.warning + '20',
          borderColor: colors.warning + '50',
          borderWidth: 1,
        };
      case 'error':
        return {
          ...baseStyle,
          backgroundColor: colors.secondary + '20',
          borderColor: colors.secondary + '50',
          borderWidth: 1,
        };
      case 'default':
      default:
        return {
          ...baseStyle,
          backgroundColor: colors.primary + '20',
          borderColor: colors.primary + '50',
          borderWidth: 1,
        };
    }
  };

  const getTextStyles = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontSize: FONTS.sizes.xs,
      fontWeight: FONTS.weights.medium as TextStyle['fontWeight'],
    };

    switch (variant) {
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
      case 'default':
      default:
        return {
          ...baseStyle,
          color: colors.primary,
        };
    }
  };

  return (
    <View style={[getBadgeStyles(), style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[getTextStyles(), textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    marginRight: SPACING.xs,
  },
});