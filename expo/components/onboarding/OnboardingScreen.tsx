import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  useWindowDimensions,
  ImageSourcePropType,
} from 'react-native';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Button } from '@/components/ui/Button';

interface OnboardingScreenProps {
  title: string;
  description: string;
  image: ImageSourcePropType;
  buttonLabel?: string;
  onButtonPress?: () => void;
  showSkip?: boolean;
  onSkip?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  title,
  description,
  image,
  buttonLabel,
  onButtonPress,
  showSkip = false,
  onSkip,
}) => {
  const { colors } = useThemeStore();
  const { width } = useWindowDimensions();
  
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={[styles.title, { color: '#FFFFFF' }]}>
          {title}
        </Text>
        
        <Text style={[styles.description, { color: '#FFFFFF' }]}>
          {description}
        </Text>
      </View>
      
      <View style={styles.footer}>
        {buttonLabel && onButtonPress && (
          <Button
            title={buttonLabel}
            onPress={onButtonPress}
            fullWidth
            gradient={true}
          />
        )}
        
        {showSkip && onSkip && (
          <Button
            title="Skip"
            onPress={onSkip}
            variant="ghost"
            style={styles.skipButton}
            textStyle={{ color: '#FFFFFF' }}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: SPACING.xl,
  },
  contentContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: FONTS.weights.bold as any,
    textAlign: 'center',
    marginBottom: SPACING.md,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  description: {
    fontSize: FONTS.sizes.lg,
    textAlign: 'center',
    paddingHorizontal: SPACING.md,
    lineHeight: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  footer: {
    marginTop: SPACING.xl,
  },
  skipButton: {
    marginTop: SPACING.md,
  },
});