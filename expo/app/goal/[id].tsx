import React, { useState, useCallback, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  Animated,
  Dimensions,
  Share,
} from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Calendar, 
  Clock, 
  Edit2, 
  Plus, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  ArrowLeft,
  MoreVertical,
  Bell,
  BellOff,
  Share2,
  Copy,
  Archive,
  BarChart2,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { MilestoneItem } from '@/components/goals/MilestoneItem';
import { GoalFormModal } from '@/components/goals/GoalFormModal';
import { ReminderModal } from '@/components/goals/ReminderModal';
import { AnalyticsModal } from '@/components/goals/AnalyticsModal';
import { Input } from '@/components/ui/Input';
import { formatDate, getDaysRemaining, formatPriority } from '@/utils/helpers';
import { getCategoryById } from '@/mocks/categories';
import { Goal, GoalStatus } from '@/types/goal';
import { scheduleGoalReminder, cancelGoalReminder } from '@/utils/notifications';
import { DraggableFlatList } from '@/components/ui/DraggableFlatList';

const { width } = Dimensions.get('window');

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useThemeStore();
  const { 
    goals, 
    updateGoal, 
    deleteGoal, 
    archiveGoal,
    duplicateGoal,
    addMilestone, 
    toggleMilestone, 
    deleteMilestone, 
    reorderMilestones,
    setGoalStatus, 
    updateGoalReminder, 
    isLoading, 
    setIsLoading 
  } = useGoalsStore();
  
  const router = useRouter();
  
  const goal = goals.find(g => g.id === id);
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [newMilestone, setNewMilestone] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  useEffect(() => {
    // Animate in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();
    
    // Simulate loading
    if (isLoading) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isLoading, fadeAnim, slideAnim]);
  
  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading goal details...</Text>
      </View>
    );
  }
  
  if (!goal) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.text }]}>
          Goal not found
        </Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          style={styles.backButton}
          gradient={true}
        />
      </SafeAreaView>
    );
  }
  
  const category = getCategoryById(goal.category);
  const daysRemaining = getDaysRemaining(goal.endDate);
  
  const handleUpdateGoal = (updatedData: Partial<Goal>) => {
    updateGoal(goal.id, updatedData);
    setShowEditModal(false);
  };
  
  const handleDeleteGoal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    
    setIsDeleting(true);
    
    Alert.alert(
      "Delete Goal",
      "Are you sure you want to delete this goal? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => {
            setIsDeleting(false);
            setShowOptions(false);
          }
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            // Cancel any scheduled notifications for this goal
            if (Platform.OS !== 'web' && goal.reminderDays && goal.reminderTime) {
              cancelGoalReminder(goal.id);
            }
            
            // Delete the goal
            deleteGoal(goal.id);
            
            // Navigate back
            router.back();
          }
        }
      ]
    );
  }, [goal, deleteGoal, router]);
  
  const handleArchiveGoal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    setIsArchiving(true);
    
    Alert.alert(
      "Archive Goal",
      "Archive this goal? It will be moved to your archives and can be restored later.",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => {
            setIsArchiving(false);
            setShowOptions(false);
          }
        },
        {
          text: "Archive",
          onPress: () => {
            // Cancel any scheduled notifications for this goal
            if (Platform.OS !== 'web' && goal.reminderDays && goal.reminderTime) {
              cancelGoalReminder(goal.id);
            }
            
            // Archive the goal
            archiveGoal(goal.id);
            
            // Navigate back
            router.back();
          }
        }
      ]
    );
  }, [goal, archiveGoal, router]);
  
  const handleDuplicateGoal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    setIsDuplicating(true);
    setShowOptions(false);
    
    const newGoalId = duplicateGoal(goal.id);
    
    setTimeout(() => {
      setIsDuplicating(false);
      if (newGoalId) {
        router.push(`/goal/${newGoalId}`);
      }
    }, 500);
  }, [goal.id, duplicateGoal, router]);
  
  const handleShareGoal = useCallback(async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setShowOptions(false);
    
    try {
      const milestoneText = goal.milestones.length > 0
        ? `\n\nMilestones:\n${goal.milestones.map((m, i) => 
            `${i + 1}. ${m.title} ${m.completed ? '✓' : ''}`
          ).join('\n')}`
        : '';
      
      const shareText = `Goal: ${goal.title}\n` +
        `Description: ${goal.description}\n` +
        `Category: ${category.name}\n` +
        `Priority: ${formatPriority(goal.priority)}\n` +
        `Progress: ${goal.progress}%\n` +
        `Status: ${goal.status.replace('_', ' ')}\n` +
        `Start Date: ${formatDate(goal.startDate)}\n` +
        (goal.endDate ? `End Date: ${formatDate(goal.endDate)}\n` : '') +
        milestoneText;
      
      await Share.share({
        message: shareText,
        title: `Goal: ${goal.title}`,
      });
    } catch (error) {
      console.error('Error sharing goal:', error);
    }
  }, [goal, category]);
  
  const handleAddMilestone = useCallback(() => {
    if (newMilestone.trim()) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      addMilestone(goal.id, newMilestone.trim());
      setNewMilestone('');
    }
  }, [goal.id, newMilestone, addMilestone]);
  
  const handleToggleMilestone = useCallback((milestoneId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    toggleMilestone(goal.id, milestoneId);
  }, [goal.id, toggleMilestone]);
  
  const handleDeleteMilestone = useCallback((milestoneId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    Alert.alert(
      "Delete Milestone",
      "Are you sure you want to delete this milestone?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMilestone(goal.id, milestoneId)
        }
      ]
    );
  }, [goal.id, deleteMilestone]);
  
  const handleReorderMilestones = useCallback((orderedIds: string[]) => {
    reorderMilestones(goal.id, orderedIds);
  }, [goal.id, reorderMilestones]);
  
  const handleStatusChange = useCallback((status: GoalStatus) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(
        status === 'completed' 
          ? Haptics.NotificationFeedbackType.Success 
          : Haptics.NotificationFeedbackType.Warning
      );
    }
    
    setGoalStatus(goal.id, status);
    setShowOptions(false);
  }, [goal.id, setGoalStatus]);
  
  const handleSetReminder = useCallback((days: number[], time: string) => {
    updateGoalReminder(goal.id, days, time);
    
    // Schedule notification
    if (Platform.OS !== 'web' && days.length > 0 && time) {
      scheduleGoalReminder(goal.id, goal.title, days, time);
    } else if (Platform.OS !== 'web') {
      cancelGoalReminder(goal.id);
    }
    
    setShowReminderModal(false);
  }, [goal.id, goal.title, updateGoalReminder]);
  
  const handleCancelReminder = useCallback(() => {
    updateGoalReminder(goal.id, undefined, undefined);
    
    if (Platform.OS !== 'web') {
      cancelGoalReminder(goal.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    
    Alert.alert("Reminder Cancelled", "Notifications for this goal have been turned off.");
    setShowOptions(false);
  }, [goal.id, updateGoalReminder]);
  
  // Determine badge variant based on priority
  const getPriorityBadgeVariant = () => {
    switch (goal.priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
      default:
        return 'default';
    }
  };
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  // Determine badge variant based on status
  const getStatusBadgeVariant = () => {
    switch (goal.status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'warning';
      case 'not_started':
      default:
        return 'default';
    }
  };
  
  return (
    <>
      <Stack.Screen 
        options={{
          headerShown: true,
          headerTitle: '',
          headerLeft: () => (
            <TouchableOpacity 
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={styles.headerRightContainer}>
              <TouchableOpacity 
                onPress={() => setShowReminderModal(true)}
                style={styles.headerButton}
              >
                {goal.reminderDays && goal.reminderDays.length > 0 ? (
                  <Bell size={20} color={colors.primary} />
                ) : (
                  <BellOff size={20} color={colors.text} />
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={() => setShowAnalyticsModal(true)}
                style={styles.headerButton}
              >
                <BarChart2 size={20} color={colors.text} />
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={() => setShowEditModal(true)}
                style={styles.headerButton}
              >
                <Edit2 size={20} color={colors.text} />
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={() => setShowOptions(!showOptions)}
                style={styles.headerButton}
              >
                <MoreVertical size={20} color={colors.text} />
              </TouchableOpacity>
              
              {showOptions && (
                <View 
                  style={[
                    styles.optionsMenu,
                    { 
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      ...styles.optionsShadow,
                    }
                  ]}
                >
                  {goal.status !== 'completed' && (
                    <TouchableOpacity 
                      style={styles.optionItem}
                      onPress={() => handleStatusChange('completed')}
                    >
                      <CheckCircle size={16} color={colors.success} />
                      <Text style={[styles.optionText, { color: colors.text }]}>
                        Mark as Completed
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  {goal.status !== 'in_progress' && (
                    <TouchableOpacity 
                      style={styles.optionItem}
                      onPress={() => handleStatusChange('in_progress')}
                    >
                      <Clock size={16} color={colors.warning} />
                      <Text style={[styles.optionText, { color: colors.text }]}>
                        Mark as In Progress
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  {goal.status !== 'not_started' && (
                    <TouchableOpacity 
                      style={styles.optionItem}
                      onPress={() => handleStatusChange('not_started')}
                    >
                      <XCircle size={16} color={colors.subtext} />
                      <Text style={[styles.optionText, { color: colors.text }]}>
                        Mark as Not Started
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity 
                    style={styles.optionItem}
                    onPress={handleDuplicateGoal}
                    disabled={isDuplicating}
                  >
                    {isDuplicating ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <>
                        <Copy size={16} color={colors.primary} />
                        <Text style={[styles.optionText, { color: colors.text }]}>
                          Duplicate Goal
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.optionItem}
                    onPress={handleShareGoal}
                  >
                    <Share2 size={16} color={colors.primary} />
                    <Text style={[styles.optionText, { color: colors.text }]}>
                      Share Goal
                    </Text>
                  </TouchableOpacity>
                  
                  {goal.reminderDays && goal.reminderDays.length > 0 && (
                    <TouchableOpacity 
                      style={styles.optionItem}
                      onPress={handleCancelReminder}
                    >
                      <BellOff size={16} color={colors.subtext} />
                      <Text style={[styles.optionText, { color: colors.text }]}>
                        Cancel Reminder
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity 
                    style={styles.optionItem}
                    onPress={handleArchiveGoal}
                    disabled={isArchiving}
                  >
                    {isArchiving ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <>
                        <Archive size={16} color={colors.primary} />
                        <Text style={[styles.optionText, { color: colors.text }]}>
                          Archive Goal
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.optionItem, styles.deleteOption, { borderTopColor: colors.divider }]}
                    onPress={handleDeleteGoal}
                    disabled={isDeleting}
                  >
                    {isDeleting ? (
                      <ActivityIndicator size="small" color={colors.secondary} />
                    ) : (
                      <>
                        <Trash2 size={16} color={colors.secondary} />
                        <Text style={[styles.optionText, { color: colors.secondary }]}>
                          Delete Goal
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ),
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerShadowVisible: false,
        }}
      />
      
      <SafeAreaView 
        style={[styles.container, { backgroundColor: colors.background }]}
        edges={['bottom']}
      >
        <Animated.ScrollView 
          style={[styles.scrollView, { opacity: fadeAnim }]}
          contentContainerStyle={{ transform: [{ translateY: slideAnim }] }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.badgesContainer}>
              <Badge 
                label={category.name}
                variant="default"
                style={{ backgroundColor: category.color + '20' }}
                textStyle={{ color: category.color }}
              />
              
              <Badge 
                label={formatPriority(goal.priority)}
                variant={getPriorityBadgeVariant()}
              />
              
              <Badge 
                label={formatStatus(goal.status)}
                variant={getStatusBadgeVariant()}
              />
              
              {goal.reminderDays && goal.reminderDays.length > 0 && (
                <Badge
                  label="Reminder Set"
                  variant="default"
                  icon={<Bell size={12} color={colors.primary} />}
                  style={{ backgroundColor: colors.primary + '10' }}
                  textStyle={{ color: colors.primary }}
                />
              )}
            </View>
            
            <Text style={[styles.title, { color: colors.text }]}>
              {goal.title}
            </Text>
            
            {goal.description ? (
              <Text style={[styles.description, { color: colors.subtext }]}>
                {goal.description}
              </Text>
            ) : null}
          </View>
          
          <Card 
            style={styles.progressCard}
            gradient={true}
            gradientColors={[colors.primary + '10', colors.secondary + '05'] as [string, string]}
          >
            <View style={styles.progressHeader}>
              <Text style={[styles.progressTitle, { color: colors.text }]}>
                Progress
              </Text>
              <Text style={[styles.progressPercent, { color: colors.primary }]}>
                {goal.progress}%
              </Text>
            </View>
            
            <ProgressBar 
              progress={goal.progress} 
              color={category.color}
              height={10}
              gradient={true}
              animated={true}
            />
          </Card>
          
          <Card style={styles.infoCard}>
            <View style={styles.infoItem}>
              <View style={[styles.infoIconContainer, { backgroundColor: colors.cardAlt }]}>
                <Calendar size={20} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.infoLabel, { color: colors.subtext }]}>
                  Start Date
                </Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {formatDate(goal.startDate)}
                </Text>
              </View>
            </View>
            
            {goal.endDate && (
              <View style={styles.infoItem}>
                <View style={[styles.infoIconContainer, { backgroundColor: colors.cardAlt }]}>
                  <Calendar size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.infoLabel, { color: colors.subtext }]}>
                    End Date
                  </Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {formatDate(goal.endDate)}
                  </Text>
                </View>
              </View>
            )}
            
            {daysRemaining !== null && (
              <View style={styles.infoItem}>
                <View style={[styles.infoIconContainer, { backgroundColor: colors.cardAlt }]}>
                  <Clock size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.infoLabel, { color: colors.subtext }]}>
                    Time Remaining
                  </Text>
                  <Text 
                    style={[
                      styles.infoValue, 
                      { 
                        color: daysRemaining < 0 
                          ? colors.secondary 
                          : daysRemaining < 7 
                            ? colors.warning 
                            : colors.text 
                      }
                    ]}
                  >
                    {daysRemaining < 0 
                      ? `${Math.abs(daysRemaining)} days overdue` 
                      : daysRemaining === 0 
                        ? 'Due today' 
                        : `${daysRemaining} days left`}
                  </Text>
                </View>
              </View>
            )}
            
            {goal.reminderDays && goal.reminderDays.length > 0 && goal.reminderTime && (
              <View style={styles.infoItem}>
                <View style={[styles.infoIconContainer, { backgroundColor: colors.cardAlt }]}>
                  <Bell size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.infoLabel, { color: colors.subtext }]}>
                    Reminder
                  </Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {formatReminderDays(goal.reminderDays)} at {formatReminderTime(goal.reminderTime)}
                  </Text>
                </View>
              </View>
            )}
          </Card>
          
          <View style={styles.milestonesHeader}>
            <Text style={[styles.milestonesTitle, { color: colors.text }]}>
              Milestones
            </Text>
            <Text style={[styles.milestonesCount, { color: colors.subtext }]}>
              {goal.milestones.filter(m => m.completed).length} of {goal.milestones.length} completed
            </Text>
          </View>
          
          <Card style={styles.milestonesCard}>
            {goal.milestones.length > 0 ? (
              <DraggableFlatList
                data={goal.milestones}
                keyExtractor={(item) => item.id}
                onDragEnd={({ data }) => handleReorderMilestones(data.map(item => item.id))}
                renderItem={({ item, drag, isActive }) => (
                  <MilestoneItem
                    key={item.id}
                    milestone={item}
                    onToggle={() => handleToggleMilestone(item.id)}
                    onDelete={() => handleDeleteMilestone(item.id)}
                    onDrag={drag}
                    isActive={isActive}
                  />
                )}
                containerStyle={{ paddingBottom: SPACING.md }}
              />
            ) : (
              <Text style={[styles.emptyMilestones, { color: colors.subtext }]}>
                No milestones yet. Add some below.
              </Text>
            )}
            
            <View style={styles.addMilestoneContainer}>
              <Input
                placeholder="Add a new milestone..."
                value={newMilestone}
                onChangeText={setNewMilestone}
                containerStyle={styles.milestoneInput}
                rightIcon={
                  <TouchableOpacity 
                    onPress={handleAddMilestone}
                    disabled={!newMilestone.trim()}
                  >
                    <Plus 
                      size={20} 
                      color={newMilestone.trim() ? colors.primary : colors.subtext} 
                    />
                  </TouchableOpacity>
                }
              />
            </View>
          </Card>
        </Animated.ScrollView>
      </SafeAreaView>
      
      <GoalFormModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleUpdateGoal}
        initialData={goal}
        title="Edit Goal"
      />
      
      <ReminderModal
        visible={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        onSubmit={handleSetReminder}
        initialDays={goal.reminderDays || []}
        initialTime={goal.reminderTime || '09:00'}
      />
      
      <AnalyticsModal
        visible={showAnalyticsModal}
        onClose={() => setShowAnalyticsModal(false)}
        goalId={goal.id}
      />
    </>
  );
}

// Helper function to format reminder days
const formatReminderDays = (days: number[]): string => {
  if (days.length === 7) return "Every day";
  
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (days.length <= 3) {
    return days.map(day => dayNames[day]).join(', ');
  }
  
  return `${days.length} days a week`;
};

// Helper function to format reminder time
const formatReminderTime = (time: string): string => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const minute = parseInt(minutes, 10);
  
  const period = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
  const formattedMinute = minute < 10 ? `0${minute}` : minute;
  
  return `${formattedHour}:${formattedMinute} ${period}`;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONTS.sizes.md,
  },
  scrollView: {
    flex: 1,
    padding: SPACING.md,
  },
  header: {
    marginBottom: SPACING.md,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold as any,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONTS.sizes.md,
    lineHeight: 22,
  },
  progressCard: {
    marginBottom: SPACING.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  progressTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold as any,
  },
  progressPercent: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold as any,
  },
  infoCard: {
    marginBottom: SPACING.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  infoIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  infoLabel: {
    fontSize: FONTS.sizes.sm,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
  },
  milestonesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  milestonesTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold as any,
  },
  milestonesCount: {
    fontSize: FONTS.sizes.sm,
  },
  milestonesCard: {
    marginBottom: SPACING.xl,
  },
  emptyMilestones: {
    textAlign: 'center',
    padding: SPACING.md,
  },
  addMilestoneContainer: {
    marginTop: SPACING.sm,
  },
  milestoneInput: {
    marginBottom: 0,
  },
  errorText: {
    fontSize: FONTS.sizes.lg,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
  backButton: {
    margin: SPACING.xl,
  },
  headerButton: {
    padding: SPACING.sm,
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  optionsMenu: {
    position: 'absolute',
    top: 45,
    right: 0,
    width: 200,
    borderRadius: 12,
    borderWidth: 1,
    padding: SPACING.xs,
    zIndex: 1000,
  },
  optionsShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: 8,
  },
  optionText: {
    marginLeft: SPACING.sm,
    fontSize: FONTS.sizes.md,
  },
  deleteOption: {
    borderTopWidth: 1,
    marginTop: SPACING.xs,
    paddingTop: SPACING.sm,
  },
});