import React from 'react';
import { 
  StyleSheet, 
  View, 
  ViewStyle, 
  StyleProp,
  TouchableOpacity,
} from 'react-native';
import { useThemeStore } from '@/store/theme-store';
import { SPACING } from '@/constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  padding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  padding = true,
}) => {
  const { colors, shadows } = useThemeStore();
  
  const cardStyle: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: padding ? SPACING.md : 0,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  };
  
  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyle, style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }
  
  return (
    <View style={[cardStyle, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({});