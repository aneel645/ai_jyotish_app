import React from 'react';
import { 
  StyleSheet, 
  TextInput, 
  View, 
  Text, 
  ViewStyle, 
  TextStyle, 
  StyleProp,
  TextInputProps,
} from 'react-native';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  labelStyle?: StyleProp<TextStyle>;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  containerStyle,
  inputStyle,
  labelStyle,
  leftIcon,
  rightIcon,
  ...props
}) => {
  const { colors } = useThemeStore();
  
  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text 
          style={[
            styles.label, 
            { color: colors.text }, 
            labelStyle
          ]}
        >
          {label}
        </Text>
      )}
      
      <View 
        style={[
          styles.inputContainer, 
          { 
            borderColor: error ? colors.secondary : colors.border,
            backgroundColor: colors.card,
          }
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        
        <TextInput
          style={[
            styles.input, 
            { 
              color: colors.text,
              paddingLeft: leftIcon ? 0 : SPACING.sm,
              paddingRight: rightIcon ? 0 : SPACING.sm,
            },
            inputStyle
          ]}
          placeholderTextColor={colors.subtext}
          {...props}
        />
        
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      
      {error && (
        <Text style={[styles.error, { color: colors.secondary }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as TextStyle['fontWeight'],
    marginBottom: SPACING.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: FONTS.sizes.md,
  },
  leftIcon: {
    paddingLeft: SPACING.sm,
  },
  rightIcon: {
    paddingRight: SPACING.sm,
  },
  error: {
    fontSize: FONTS.sizes.xs,
    marginTop: SPACING.xs,
  },
});