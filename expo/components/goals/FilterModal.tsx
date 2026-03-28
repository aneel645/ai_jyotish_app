import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
} from 'react-native';
import { X, SlidersHorizontal, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { GoalStatus, GoalPriority } from '@/types/goal';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: {
    status?: GoalStatus | null;
    priority?: GoalPriority | null;
  }) => void;
  initialFilters: {
    status?: GoalStatus | null;
    priority?: GoalPriority | null;
  };
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  onApply,
  initialFilters,
}) => {
  const { colors } = useThemeStore();
  const [selectedStatus, setSelectedStatus] = useState<GoalStatus | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<GoalPriority | null>(null);
  
  // Animation values
  const slideAnim = useRef(new Animated.Value(300)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    if (visible) {
      // Start animations
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start();
      
      // Set initial filters
      setSelectedStatus(initialFilters.status || null);
      setSelectedPriority(initialFilters.priority || null);
    } else {
      // Reset animations when modal closes
      slideAnim.setValue(300);
      fadeAnim.setValue(0);
    }
  }, [visible, initialFilters, slideAnim, fadeAnim]);
  
  const handleClose = () => {
    // Animate out
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start(() => {
      onClose();
    });
  };
  
  const handleApply = () => {
    if (Haptics.impactAsync && !visible) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    onApply({
      status: selectedStatus,
      priority: selectedPriority,
    });
  };
  
  const handleClearFilters = () => {
    if (Haptics.impactAsync && !visible) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setSelectedStatus(null);
    setSelectedPriority(null);
  };
  
  const statusOptions: { value: GoalStatus; label: string }[] = [
    { value: 'not_started', label: 'Not Started' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
  ];
  
  const priorityOptions: { value: GoalPriority; label: string }[] = [
    { value: 'low', label: 'Low Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'high', label: 'High Priority' },
  ];
  
  return (
    <Modal
      visible={visible}
      animationType="none" // We'll handle our own animations
      transparent={true}
      onRequestClose={handleClose}
    >
      <Animated.View
        style={[
          styles.modalContainer, 
          { 
            backgroundColor: colors.overlay,
            opacity: fadeAnim,
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.backdropTouchable} 
          activeOpacity={1} 
          onPress={handleClose}
        />
        
        <Animated.View 
          style={[
            styles.modalContent,
            { 
              backgroundColor: colors.background,
              borderColor: colors.border,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <LinearGradient
            colors={[colors.primary + '10', 'transparent'] as [string, string]}
            style={styles.modalHeader}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            <View style={styles.headerContent}>
              <SlidersHorizontal size={24} color={colors.primary} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Filter Goals
              </Text>
            </View>
            <TouchableOpacity 
              onPress={handleClose}
              style={[styles.closeButton, { backgroundColor: colors.cardAlt }]}
            >
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </LinearGradient>
          
          <ScrollView 
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Status
            </Text>
            
            <View style={styles.optionsContainer}>
              {statusOptions.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    { 
                      backgroundColor: selectedStatus === option.value 
                        ? colors.primary + '20' 
                        : colors.cardAlt,
                      borderColor: selectedStatus === option.value
                        ? colors.primary
                        : 'transparent',
                    }
                  ]}
                  onPress={() => {
                    if (Haptics.impactAsync && !visible) {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setSelectedStatus(
                      selectedStatus === option.value ? null : option.value
                    );
                  }}
                >
                  <Text 
                    style={[
                      styles.optionText, 
                      { 
                        color: selectedStatus === option.value 
                          ? colors.primary 
                          : colors.text,
                        fontWeight: selectedStatus === option.value
                          ? FONTS.weights.semibold
                          : FONTS.weights.regular,
                      } as any
                    ]}
                  >
                    {option.label}
                  </Text>
                  
                  {selectedStatus === option.value && (
                    <View style={[styles.checkIcon, { backgroundColor: colors.primary }]}>
                      <Check size={12} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
            
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Priority
            </Text>
            
            <View style={styles.optionsContainer}>
              {priorityOptions.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    { 
                      backgroundColor: selectedPriority === option.value 
                        ? getPriorityColor(option.value, colors) + '20' 
                        : colors.cardAlt,
                      borderColor: selectedPriority === option.value
                        ? getPriorityColor(option.value, colors)
                        : 'transparent',
                    }
                  ]}
                  onPress={() => {
                    if (Haptics.impactAsync && !visible) {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setSelectedPriority(
                      selectedPriority === option.value ? null : option.value
                    );
                  }}
                >
                  <Text 
                    style={[
                      styles.optionText, 
                      { 
                        color: selectedPriority === option.value 
                          ? getPriorityColor(option.value, colors) 
                          : colors.text,
                        fontWeight: selectedPriority === option.value
                          ? FONTS.weights.semibold
                          : FONTS.weights.regular,
                      } as any
                    ]}
                  >
                    {option.label}
                  </Text>
                  
                  {selectedPriority === option.value && (
                    <View style={[
                      styles.checkIcon, 
                      { backgroundColor: getPriorityColor(option.value, colors) }
                    ]}>
                      <Check size={12} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          
          <View style={[styles.footer, { borderTopColor: colors.divider }]}>
            <Button
              title="Clear Filters"
              onPress={handleClearFilters}
              variant="outline"
              style={styles.clearButton}
              disabled={!selectedStatus && !selectedPriority}
            />
            <Button
              title="Apply Filters"
              onPress={handleApply}
              style={styles.applyButton}
              gradient={true}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// Helper function to get color based on priority
const getPriorityColor = (priority: GoalPriority, colors: any) => {
  switch (priority) {
    case 'high':
      return colors.secondary;
    case 'medium':
      return colors.warning;
    case 'low':
      return colors.primary;
    default:
      return colors.primary;
  }
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.semibold as any,
    marginLeft: SPACING.sm,
  },
  scrollView: {
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  optionsContainer: {
    gap: SPACING.sm,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionText: {
    fontSize: FONTS.sizes.md,
  },
  checkIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    padding: SPACING.md,
    borderTopWidth: 1,
  },
  clearButton: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  applyButton: {
    flex: 2,
  },
});