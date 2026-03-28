import React from 'react';
import { 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
  gradient?: boolean;
  animated?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  fullWidth = false,
  gradient = false,
  animated = false,
}) => {
  const { colors } = useThemeStore();
  
  // Animation values
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  
  const handlePressIn = () => {
    if (animated && !disabled && !loading) {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
      }).start();
    }
  };
  
  const handlePressOut = () => {
    if (animated && !disabled && !loading) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }
  };
  
  // Determine button styles based on variant
  const getButtonStyles = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      opacity: disabled ? 0.6 : 1,
      width: fullWidth ? '100%' : undefined,
    };
    
    // Size variations
    switch (size) {
      case 'xs':
        baseStyle.paddingVertical = SPACING.xs / 2;
        baseStyle.paddingHorizontal = SPACING.sm;
        break;
      case 'sm':
        baseStyle.paddingVertical = SPACING.xs;
        baseStyle.paddingHorizontal = SPACING.md;
        break;
      case 'lg':
        baseStyle.paddingVertical = SPACING.md;
        baseStyle.paddingHorizontal = SPACING.lg;
        break;
      case 'md':
      default:
        baseStyle.paddingVertical = SPACING.sm;
        baseStyle.paddingHorizontal = SPACING.md;
    }
    
    // Variant styles
    switch (variant) {
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: gradient ? 'transparent' : colors.secondary,
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.primary,
        };
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      case 'danger':
        return {
          ...baseStyle,
          backgroundColor: gradient ? 'transparent' : colors.error,
        };
      case 'primary':
      default:
        return {
          ...baseStyle,
          backgroundColor: gradient ? 'transparent' : colors.primary,
        };
    }
  };
  
  // Determine text styles based on variant
  const getTextStyles = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontWeight: FONTS.weights.medium as TextStyle['fontWeight'],
    };
    
    // Size variations
    switch (size) {
      case 'xs':
        baseStyle.fontSize = FONTS.sizes.xs;
        break;
      case 'sm':
        baseStyle.fontSize = FONTS.sizes.sm;
        break;
      case 'lg':
        baseStyle.fontSize = FONTS.sizes.lg;
        break;
      case 'md':
      default:
        baseStyle.fontSize = FONTS.sizes.md;
    }
    
    // Variant styles
    switch (variant) {
      case 'outline':
      case 'ghost':
        return {
          ...baseStyle,
          color: colors.primary,
        };
      case 'danger':
        return {
          ...baseStyle,
          color: '#FFFFFF',
        };
      case 'primary':
      case 'secondary':
      default:
        return {
          ...baseStyle,
          color: '#FFFFFF',
        };
    }
  };
  
  const renderButtonContent = () => (
    <>
      {loading ? (
        <ActivityIndicator 
          size="small" 
          color={variant === 'outline' || variant === 'ghost' ? colors.primary : '#FFFFFF'} 
        />
      ) : (
        <>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[getTextStyles(), textStyle]}>
            {title}
          </Text>
        </>
      )}
    </>
  );
  
  const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);
  
  if (gradient && (variant === 'primary' || variant === 'secondary' || variant === 'danger')) {
    // Determine gradient colors based on variant
    const gradientColorsArray: [string, string] = 
      variant === 'primary' 
        ? [colors.primary, '#3755E0'] // Gradient for primary
        : variant === 'secondary'
          ? [colors.secondary, '#E5007A'] // Gradient for secondary
          : [colors.error, '#FF3B30']; // Gradient for danger
      
    return (
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[
          { transform: [{ scale: scaleAnim }] },
          style
        ]}
      >
        <LinearGradient
          colors={gradientColorsArray}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[getButtonStyles(), styles.gradient]}
        >
          {renderButtonContent()}
        </LinearGradient>
      </AnimatedTouchable>
    );
  }
  
  return (
    <AnimatedTouchable
      style={[
        getButtonStyles(), 
        { transform: [{ scale: scaleAnim }] },
        style
      ]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {renderButtonContent()}
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    marginRight: SPACING.xs,
  },
  gradient: {
    borderRadius: 12,
  }
});