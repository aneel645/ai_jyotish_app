import React from 'react';
import { 
  StyleSheet, 
  View, 
  ViewStyle, 
  StyleProp,
  TouchableOpacity,
  Platform,
  Animated,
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
  gradientColors?: [string, string];
  elevated?: boolean;
  animated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  padding = true,
  gradient = false,
  gradientColors,
  elevated = true,
  animated = false,
}) => {
  const { colors, shadows } = useThemeStore();
  
  // Animation values
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  
  const handlePressIn = () => {
    if (animated && onPress) {
      Animated.spring(scaleAnim, {
        toValue: 0.98,
        useNativeDriver: true,
      }).start();
    }
  };
  
  const handlePressOut = () => {
    if (animated && onPress) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }
  };
  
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
      // Ensure colors is a tuple with at least two elements
      const defaultGradientColors: [string, string] = [colors.primary + '20', colors.secondary + '10'];
      const gradientColorsArray = gradientColors || defaultGradientColors;
        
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
  
  const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);
  const AnimatedView = Animated.createAnimatedComponent(View);
  
  if (onPress) {
    return (
      <AnimatedTouchable
        style={[
          cardStyle, 
          style, 
          animated ? { transform: [{ scale: scaleAnim }] } : null
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.7}
      >
        {renderContent()}
      </AnimatedTouchable>
    );
  }
  
  return (
    <AnimatedView 
      style={[
        cardStyle, 
        style,
        animated ? { transform: [{ scale: scaleAnim }] } : null
      ]}
    >
      {renderContent()}
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    overflow: 'hidden',
  },
});