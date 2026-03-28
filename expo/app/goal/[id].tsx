import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity,
  Alert,
  Platform,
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
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { MilestoneItem } from '@/components/goals/MilestoneItem';
import { GoalFormModal } from '@/components/goals/GoalFormModal';
import { Input } from '@/components/ui/Input';
import { formatDate, getDaysRemaining, formatPriority } from '@/utils/helpers';
import { getCategoryById } from '@/mocks/categories';
import { Goal, GoalStatus } from '@/types/goal';

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useThemeStore();
  const { goals, updateGoal, deleteGoal, addMilestone, toggleMilestone, deleteMilestone, setGoalStatus } = useGoalsStore();
  const router = useRouter();
  
  const goal = goals.find(g => g.id === id);
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [newMilestone, setNewMilestone] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  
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
  
  const handleDeleteGoal = () => {
    Alert.alert(
      "Delete Goal",
      "Are you sure you want to delete this goal?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteGoal(goal.id);
            router.back();
          }
        }
      ]
    );
  };
  
  const handleAddMilestone = () => {
    if (newMilestone.trim()) {
      addMilestone(goal.id, newMilestone.trim());
      setNewMilestone('');
    }
  };
  
  const handleToggleMilestone = (milestoneId: string) => {
    toggleMilestone(goal.id, milestoneId);
  };
  
  const handleDeleteMilestone = (milestoneId: string) => {
    deleteMilestone(goal.id, milestoneId);
  };
  
  const handleStatusChange = (status: GoalStatus) => {
    setGoalStatus(goal.id, status);
    setShowOptions(false);
  };
  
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
                    style={[styles.optionItem, styles.deleteOption, { borderTopColor: colors.divider }]}
                    onPress={handleDeleteGoal}
                  >
                    <Trash2 size={16} color={colors.secondary} />
                    <Text style={[styles.optionText, { color: colors.secondary }]}>
                      Delete Goal
                    </Text>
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
        <ScrollView 
          style={styles.scrollView}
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
            gradientColors={[colors.primary + '10', colors.secondary + '05']}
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
              goal.milestones.map(milestone => (
                <MilestoneItem
                  key={milestone.id}
                  milestone={milestone}
                  onToggle={() => handleToggleMilestone(milestone.id)}
                  onDelete={() => handleDeleteMilestone(milestone.id)}
                />
              ))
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
        </ScrollView>
      </SafeAreaView>
      
      <GoalFormModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleUpdateGoal}
        initialData={goal}
        title="Edit Goal"
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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