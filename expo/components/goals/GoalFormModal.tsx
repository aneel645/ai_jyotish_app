import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { X, Calendar, Clock, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Goal, GoalCategory, GoalPriority } from '@/types/goal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';
import { categories } from '@/mocks/categories';
import { CategoryPill } from './CategoryPill';

interface GoalFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (goalData: Partial<Goal>) => void;
  initialData?: Partial<Goal>;
  title?: string;
}

export const GoalFormModal: React.FC<GoalFormModalProps> = ({
  visible,
  onClose,
  onSubmit,
  initialData,
  title = 'Add New Goal',
}) => {
  const { colors } = useThemeStore();
  const [goalTitle, setGoalTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('personal');
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Animation values
  const slideAnim = useRef(new Animated.Value(300)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // Reset form when modal opens with initialData or empty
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
      
      if (initialData) {
        setGoalTitle(initialData.title || '');
        setDescription(initialData.description || '');
        setCategory(initialData.category || 'personal');
        setPriority(initialData.priority || 'medium');
        setStartDate(initialData.startDate || new Date().toISOString().split('T')[0]);
        setEndDate(initialData.endDate || '');
      } else {
        // Reset form for new goal
        setGoalTitle('');
        setDescription('');
        setCategory('personal');
        setPriority('medium');
        setStartDate(new Date().toISOString().split('T')[0]);
        setEndDate('');
      }
      setErrors({});
    } else {
      // Reset animations when modal closes
      slideAnim.setValue(300);
      fadeAnim.setValue(0);
    }
  }, [visible, initialData, slideAnim, fadeAnim]);
  
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!goalTitle.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!category) {
      newErrors.category = 'Category is required';
    }
    
    if (!startDate) {
      newErrors.startDate = 'Start date is required';
    }
    
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      newErrors.endDate = 'End date must be after start date';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validateForm()) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      setIsSubmitting(true);
      
      const goalData: Partial<Goal> = {
        title: goalTitle.trim(),
        description: description.trim(),
        category,
        priority,
        startDate,
        endDate: endDate || undefined,
        status: initialData?.status || 'not_started',
        progress: initialData?.progress || 0,
      };
      
      // Simulate a brief loading state
      setTimeout(() => {
        setIsSubmitting(false);
        onSubmit(goalData);
      }, 500);
    } else {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }
  };
  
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
  
  const priorityOptions: { value: GoalPriority; label: string }[] = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];
  
  // Date picker handlers
  const showDatePicker = (dateType: 'start' | 'end') => {
    if (Platform.OS === 'web') {
      // For web, we'll use the native date input which is handled in the UI
      return;
    }
    
    // For native platforms, we would typically use DateTimePickerAndroid or similar
    // Since we can't use native date pickers in this environment, we'll simulate with a simple date input
    const currentDate = dateType === 'start' ? startDate : endDate;
    const year = currentDate ? new Date(currentDate).getFullYear() : new Date().getFullYear();
    const month = currentDate ? new Date(currentDate).getMonth() : new Date().getMonth();
    const day = currentDate ? new Date(currentDate).getDate() : new Date().getDate();
    
    // Simple date picker simulation with prompt
    Alert.prompt(
      `Select ${dateType === 'start' ? 'Start' : 'End'} Date`,
      'Enter date in YYYY-MM-DD format',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: (date?: string) => {
            if (date) {
              if (dateType === 'start') {
                setStartDate(date);
              } else {
                setEndDate(date);
              }
            }
          },
        },
      ],
      'plain-text',
      currentDate || new Date().toISOString().split('T')[0],
    );
  };
  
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
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
          >
            <LinearGradient
              colors={[colors.primary + '10', 'transparent'] as [string, string]}
              style={styles.modalHeader}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {title}
              </Text>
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
              <Input
                label="Goal Title"
                placeholder="What do you want to achieve?"
                value={goalTitle}
                onChangeText={setGoalTitle}
                error={errors.title}
                maxLength={100}
              />
              <Input
                label="Description (Optional)"
                placeholder="Add more details about your goal"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={styles.textArea}
                maxLength={500}
              />
              
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Category
              </Text>
              {errors.category && (
                <Text style={[styles.errorText, { color: colors.secondary }]}>
                  {errors.category}
                </Text>
              )}
              
              <View style={styles.categoriesContainer}>
                {categories.map((cat) => (
                  <CategoryPill
                    key={cat.id}
                    category={cat}
                    selected={category === cat.id}
                    onPress={() => {
                      setCategory(cat.id);
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                    }}
                  />
                ))}
              </View>
              
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Priority
              </Text>
              <View style={styles.priorityContainer}>
                {priorityOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.priorityOption,
                      { 
                        backgroundColor: priority === option.value 
                          ? getPriorityColor(option.value, colors) + '20'
                          : colors.card,
                        borderColor: priority === option.value
                          ? getPriorityColor(option.value, colors)
                          : colors.border,
                      }
                    ]}
                    onPress={() => {
                      setPriority(option.value);
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                    }}
                  >
                    <View style={styles.priorityContent}>
                      {priority === option.value && (
                        <View style={[styles.checkIcon, { backgroundColor: getPriorityColor(option.value, colors) }]}>
                          <Check size={12} color="#FFFFFF" />
                        </View>
                      )}
                      <Text 
                        style={[
                          styles.priorityText,
                          { 
                            color: priority === option.value
                              ? getPriorityColor(option.value, colors)
                              : colors.text,
                            fontWeight: priority === option.value 
                              ? FONTS.weights.semibold 
                              : FONTS.weights.regular,
                          } as any
                        ]}
                      >
                        {option.label}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={styles.dateContainer}>
                <View style={styles.dateField}>
                  <Text style={[styles.dateLabel, { color: colors.text }]}>
                    Start Date
                  </Text>
                  {Platform.OS === 'web' ? (
                    <View style={[styles.dateInputWeb, { borderColor: errors.startDate ? colors.secondary : colors.border, backgroundColor: colors.card }]}>
                      <Calendar size={16} color={colors.subtext} />
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        style={{
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: colors.text,
                          fontSize: FONTS.sizes.md,
                          flex: 1,
                          outline: 'none',
                          paddingLeft: 8,
                        }}
                      />
                    </View>
                  ) : (
                    <TouchableOpacity 
                      style={[
                        styles.dateInput,
                        { 
                          borderColor: errors.startDate ? colors.secondary : colors.border,
                          backgroundColor: colors.card,
                        }
                      ]}
                      onPress={() => showDatePicker('start')}
                    >
                      <Calendar size={16} color={colors.subtext} />
                      <Text style={[styles.dateText, { color: colors.text }]}>
                        {startDate || 'Select date'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {errors.startDate && (
                    <Text style={[styles.errorText, { color: colors.secondary }]}>
                      {errors.startDate}
                    </Text>
                  )}
                </View>
                
                <View style={styles.dateField}>
                  <Text style={[styles.dateLabel, { color: colors.text }]}>
                    End Date (Optional)
                  </Text>
                  {Platform.OS === 'web' ? (
                    <View style={[styles.dateInputWeb, { borderColor: errors.endDate ? colors.secondary : colors.border, backgroundColor: colors.card }]}>
                      <Calendar size={16} color={colors.subtext} />
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        style={{
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: colors.text,
                          fontSize: FONTS.sizes.md,
                          flex: 1,
                          outline: 'none',
                          paddingLeft: 8,
                        }}
                      />
                    </View>
                  ) : (
                    <TouchableOpacity 
                      style={[
                        styles.dateInput,
                        { 
                          borderColor: errors.endDate ? colors.secondary : colors.border,
                          backgroundColor: colors.card,
                        }
                      ]}
                      onPress={() => showDatePicker('end')}
                    >
                      <Calendar size={16} color={colors.subtext} />
                      <Text style={[styles.dateText, { color: endDate ? colors.text : colors.subtext }]}>
                        {endDate || 'Select date'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {errors.endDate && (
                    <Text style={[styles.errorText, { color: colors.secondary }]}>
                      {errors.endDate}
                    </Text>
                  )}
                </View>
              </View>
            </ScrollView>
            
            <View style={[styles.footer, { borderTopColor: colors.divider }]}>
              <Button
                title="Cancel"
                onPress={handleClose}
                variant="outline"
                style={styles.cancelButton}
              />
              <Button
                title={initialData ? 'Update Goal' : 'Create Goal'}
                onPress={handleSubmit}
                style={styles.submitButton}
                gradient={true}
                loading={isSubmitting}
                disabled={isSubmitting}
              />
            </View>
          </KeyboardAvoidingView>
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
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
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
  },
  scrollView: {
    padding: SPACING.md,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  priorityOption: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  priorityContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  priorityText: {
    fontSize: FONTS.sizes.md,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  dateField: {
    flex: 1,
  },
  dateLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
    marginBottom: SPACING.xs,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: SPACING.sm,
  },
  dateInputWeb: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: SPACING.sm,
    height: 50,
  },
  dateText: {
    marginLeft: SPACING.xs,
    fontSize: FONTS.sizes.md,
  },
  errorText: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    padding: SPACING.md,
    borderTopWidth: 1,
  },
  cancelButton: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  submitButton: {
    flex: 2,
  },
});