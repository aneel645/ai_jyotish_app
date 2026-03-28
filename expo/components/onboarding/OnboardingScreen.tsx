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
      <View style={styles.imageContainer}>
        <Image 
          source={image} 
          style={[styles.image, { width: width * 0.8 }]} 
          resizeMode="contain"
        />
      </View>
      
      <View style={styles.contentContainer}>
        <Text style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        
        <Text style={[styles.description, { color: colors.subtext }]}>
          {description}
        </Text>
      </View>
      
      <View style={styles.footer}>
        {buttonLabel && onButtonPress && (
          <Button
            title={buttonLabel}
            onPress={onButtonPress}
            fullWidth
          />
        )}
        
        {showSkip && onSkip && (
          <Button
            title="Skip"
            onPress={onSkip}
            variant="ghost"
            style={styles.skipButton}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: SPACING.xl,
  },
  imageContainer: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    height: '80%',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: FONTS.weights.bold as any,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: FONTS.sizes.lg,
    textAlign: 'center',
    paddingHorizontal: SPACING.md,
  },
  footer: {
    marginTop: SPACING.xl,
  },
  skipButton: {
    marginTop: SPACING.md,
  },
});