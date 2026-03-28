import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity,
  Modal,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { X, Bell, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useThemeStore } from '@/store/theme-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { requestNotificationPermissions } from '@/utils/notifications';

interface ReminderModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (days: number[], time: string) => void;
  initialDays?: number[];
  initialTime?: string;
}

export const ReminderModal: React.FC<ReminderModalProps> = ({
  visible,
  onClose,
  onSubmit,
  initialDays = [],
  initialTime = '09:00',
}) => {
  const { colors } = useThemeStore();
  const [selectedDays, setSelectedDays] = useState<number[]>(initialDays);
  const [selectedTime, setSelectedTime] = useState(initialTime);
  const [permissionGranted, setPermissionGranted] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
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
      
      setSelectedDays(initialDays);
      setSelectedTime(initialTime);
      checkPermissions();
    } else {
      // Reset animations when modal closes
      slideAnim.setValue(300);
      fadeAnim.setValue(0);
    }
  }, [visible, initialDays, initialTime, slideAnim, fadeAnim]);
  
  const checkPermissions = async () => {
    const granted = await requestNotificationPermissions();
    setPermissionGranted(granted);
  };
  
  const handleDayToggle = (day: number) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setSelectedDays(prev => {
      if (prev.includes(day)) {
        return prev.filter(d => d !== day);
      } else {
        return [...prev, day].sort();
      }
    });
  };
  
  const handleTimeChange = (time: string) => {
    setSelectedTime(time);
  };
  
  const handleSubmit = () => {
    if (selectedDays.length === 0) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      return;
    }
    
    setIsSubmitting(true);
    
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    // Simulate a brief loading state
    setTimeout(() => {
      setIsSubmitting(false);
      onSubmit(selectedDays, selectedTime);
    }, 500);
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
  
  const handleSelectAllDays = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    if (selectedDays.length === 7) {
      setSelectedDays([]);
    } else {
      setSelectedDays([0, 1, 2, 3, 4, 5, 6]);
    }
  };
  
  const handleSelectWeekdays = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setSelectedDays([1, 2, 3, 4, 5]);
  };
  
  const handleSelectWeekends = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setSelectedDays([0, 6]);
  };
  
  const days = [
    { id: 0, name: 'Sun' },
    { id: 1, name: 'Mon' },
    { id: 2, name: 'Tue' },
    { id: 3, name: 'Wed' },
    { id: 4, name: 'Thu' },
    { id: 5, name: 'Fri' },
    { id: 6, name: 'Sat' },
  ];
  
  // Generate time options (hourly from 6 AM to 10 PM)
  const timeOptions = [];
  for (let hour = 6; hour <= 22; hour++) {
    const hourStr = hour < 10 ? `0${hour}` : `${hour}`;
    timeOptions.push(`${hourStr}:00`);
    timeOptions.push(`${hourStr}:30`);
  }
  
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
              <Bell size={24} color={colors.primary} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Set Reminder
              </Text>
            </View>
            <TouchableOpacity 
              onPress={handleClose}
              style={[styles.closeButton, { backgroundColor: colors.cardAlt }]}
            >
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </LinearGradient>
          
          {!permissionGranted ? (
            <View style={styles.permissionContainer}>
              <Text style={[styles.permissionTitle, { color: colors.text }]}>
                Notification Permission Required
              </Text>
              <Text style={[styles.permissionText, { color: colors.subtext }]}>
                Please enable notifications in your device settings to receive reminders for your goals.
              </Text>
              <Button
                title="Check Again"
                onPress={checkPermissions}
                style={styles.permissionButton}
                gradient={true}
              />
            </View>
          ) : (
            <ScrollView 
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Repeat on these days
              </Text>
              
              <View style={styles.daysContainer}>
                {days.map(day => (
                  <TouchableOpacity
                    key={day.id}
                    style={[
                      styles.dayButton,
                      { 
                        backgroundColor: selectedDays.includes(day.id) 
                          ? colors.primary 
                          : colors.cardAlt,
                      }
                    ]}
                    onPress={() => handleDayToggle(day.id)}
                  >
                    <Text 
                      style={[
                        styles.dayText, 
                        { 
                          color: selectedDays.includes(day.id) 
                            ? '#FFFFFF' 
                            : colors.text 
                        }
                      ]}
                    >
                      {day.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={styles.presetContainer}>
                <TouchableOpacity
                  style={[styles.presetButton, { borderColor: colors.border }]}
                  onPress={handleSelectAllDays}
                >
                  <Text style={[styles.presetText, { color: colors.primary }]}>
                    {selectedDays.length === 7 ? 'Clear All' : 'Every Day'}
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.presetButton, { borderColor: colors.border }]}
                  onPress={handleSelectWeekdays}
                >
                  <Text style={[styles.presetText, { color: colors.primary }]}>
                    Weekdays
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.presetButton, { borderColor: colors.border }]}
                  onPress={handleSelectWeekends}
                >
                  <Text style={[styles.presetText, { color: colors.primary }]}>
                    Weekends
                  </Text>
                </TouchableOpacity>
              </View>
              
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Reminder Time
              </Text>
              
              <View style={styles.timeContainer}>
                {Platform.OS === 'web' ? (
                  <View style={[styles.timeInputWeb, { borderColor: colors.border, backgroundColor: colors.card }]}>
                    <input
                      type="time"
                      value={selectedTime}
                      onChange={(e) => handleTimeChange(e.target.value)}
                      style={{
                        border: 'none',
                        backgroundColor: 'transparent',
                        color: colors.text,
                        fontSize: FONTS.sizes.md,
                        flex: 1,
                        outline: 'none',
                        padding: SPACING.sm,
                      }}
                    />
                  </View>
                ) : (
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.timeOptionsContainer}
                  >
                    {timeOptions.map(time => (
                      <TouchableOpacity
                        key={time}
                        style={[
                          styles.timeOption,
                          { 
                            backgroundColor: selectedTime === time 
                              ? colors.primary 
                              : colors.cardAlt,
                          }
                        ]}
                        onPress={() => handleTimeChange(time)}
                      >
                        {selectedTime === time && (
                          <View style={styles.selectedTimeCheck}>
                            <Check size={12} color="#FFFFFF" />
                          </View>
                        )}
                        <Text 
                          style={[
                            styles.timeText, 
                            { 
                              color: selectedTime === time 
                                ? '#FFFFFF' 
                                : colors.text 
                            }
                          ]}
                        >
                          {formatTimeDisplay(time)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
              
              <Text style={[styles.reminderNote, { color: colors.subtext }]}>
                You will receive notifications on the selected days at {formatTimeDisplay(selectedTime)}.
              </Text>
            </ScrollView>
          )}
          
          <View style={[styles.footer, { borderTopColor: colors.divider }]}>
            <Button
              title="Cancel"
              onPress={handleClose}
              variant="outline"
              style={styles.cancelButton}
            />
            <Button
              title="Set Reminder"
              onPress={handleSubmit}
              style={styles.submitButton}
              gradient={true}
              disabled={!permissionGranted || selectedDays.length === 0 || isSubmitting}
              loading={isSubmitting}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// Helper function to format time for display
const formatTimeDisplay = (time: string): string => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const minute = parseInt(minutes, 10);
  
  const period = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
  const formattedMinute = minute < 10 ? `0${minute}` : minute;
  
  return `${formattedHour}:${formattedMinute} ${period}`;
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
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
  },
  presetContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  presetButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: 16,
    borderWidth: 1,
  },
  presetText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
  },
  timeContainer: {
    marginBottom: SPACING.md,
  },
  timeInputWeb: {
    borderWidth: 1,
    borderRadius: 12,
    height: 50,
  },
  timeOptionsContainer: {
    paddingBottom: SPACING.sm,
  },
  timeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 16,
    marginRight: SPACING.xs,
  },
  selectedTimeCheck: {
    marginRight: 4,
  },
  timeText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
  },
  reminderNote: {
    fontSize: FONTS.sizes.sm,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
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
  permissionContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  permissionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold as any,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 22,
  },
  permissionButton: {
    minWidth: 150,
  },
});