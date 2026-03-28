import React from 'react';
import { 
  StyleSheet, 
  TouchableOpacity, 
  View, 
  Text, 
  ViewStyle, 
  TextStyle, 
  StyleProp,
  Animated,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  size?: number;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onToggle,
  label,
  disabled = false,
  style,
  labelStyle,
  size = 22,
}) => {
  const { colors } = useThemeStore();
  
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onToggle}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View 
        style={[
          styles.checkbox, 
          { 
            width: size, 
            height: size,
            borderColor: checked ? colors.primary : colors.border,
            backgroundColor: checked ? colors.primary : 'transparent',
            opacity: disabled ? 0.5 : 1,
          }
        ]}
      >
        {checked && (
          <Check 
            size={size - 6} 
            color="#FFFFFF" 
            strokeWidth={3}
          />
        )}
      </View>
      
      {label && (
        <Text 
          style={[
            styles.label, 
            { 
              color: colors.text,
              opacity: disabled ? 0.5 : 1,
            },
            labelStyle
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    borderWidth: 2,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    marginLeft: SPACING.sm,
    fontSize: FONTS.sizes.md,
  },
});