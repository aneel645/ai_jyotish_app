import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { X, BarChart2, Calendar, Clock, CheckCircle, Target } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDate } from '@/utils/helpers';

const { width } = Dimensions.get('window');

interface AnalyticsModalProps {
  visible: boolean;
  onClose: () => void;
  goalId: string;
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({
  visible,
  onClose,
  goalId,
}) => {
  const { colors } = useThemeStore();
  const { goals, getGoalAnalytics } = useGoalsStore();
  
  // Animation values
  const slideAnim = useRef(new Animated.Value(300)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // Get goal analytics
  const goalWithAnalytics = getGoalAnalytics().find(g => g.id === goalId);
  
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
    } else {
      // Reset animations when modal closes
      slideAnim.setValue(300);
      fadeAnim.setValue(0);
    }
  }, [visible, slideAnim, fadeAnim]);
  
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
  
  if (!goalWithAnalytics) {
    return null;
  }
  
  const { analytics } = goalWithAnalytics;
  
  // Calculate time spent (days since creation)
  const timeSpent = analytics.daysSinceCreation;
  
  // Calculate milestone completion rate
  const milestoneCompletionRate = Math.round(analytics.milestoneCompletionRate);
  
  // Calculate average time per milestone (if any completed)
  const completedMilestones = goalWithAnalytics.milestones.filter(m => m.completed);
  let avgTimePerMilestone = null;
  
  if (completedMilestones.length > 0 && timeSpent > 0) {
    avgTimePerMilestone = Math.round(timeSpent / completedMilestones.length);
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
              <BarChart2 size={24} color={colors.primary} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Goal Analytics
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
            <Text style={[styles.goalTitle, { color: colors.text }]}>
              {goalWithAnalytics.title}
            </Text>
            
            <View style={styles.dateInfo}>
              <View style={styles.dateItem}>
                <Text style={[styles.dateLabel, { color: colors.subtext }]}>
                  Created
                </Text>
                <Text style={[styles.dateValue, { color: colors.text }]}>
                  {formatDate(goalWithAnalytics.createdAt)}
                </Text>
              </View>
              
              {goalWithAnalytics.completedAt && (
                <View style={styles.dateItem}>
                  <Text style={[styles.dateLabel, { color: colors.subtext }]}>
                    Completed
                  </Text>
                  <Text style={[styles.dateValue, { color: colors.text }]}>
                    {formatDate(goalWithAnalytics.completedAt)}
                  </Text>
                </View>
              )}
            </View>
            
            <View style={styles.statsGrid}>
              <Card style={styles.statCard}>
                <View style={styles.statContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.primary + '10' }]}>
                    <Target size={20} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={[styles.statLabel, { color: colors.subtext }]}>
                      Progress
                    </Text>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      {goalWithAnalytics.progress}%
                    </Text>
                  </View>
                </View>
                <ProgressBar 
                  progress={goalWithAnalytics.progress} 
                  color={colors.primary}
                  height={6}
                  gradient={true}
                />
              </Card>
              
              <Card style={styles.statCard}>
                <View style={styles.statContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.success + '10' }]}>
                    <CheckCircle size={20} color={colors.success} />
                  </View>
                  <View>
                    <Text style={[styles.statLabel, { color: colors.subtext }]}>
                      Milestones
                    </Text>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      {completedMilestones.length} / {goalWithAnalytics.milestones.length}
                    </Text>
                  </View>
                </View>
                <ProgressBar 
                  progress={milestoneCompletionRate} 
                  color={colors.success}
                  height={6}
                  gradient={true}
                />
              </Card>
              
              <Card style={styles.statCard}>
                <View style={styles.statContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.warning + '10' }]}>
                    <Clock size={20} color={colors.warning} />
                  </View>
                  <View>
                    <Text style={[styles.statLabel, { color: colors.subtext }]}>
                      Time Spent
                    </Text>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      {timeSpent} days
                    </Text>
                  </View>
                </View>
              </Card>
              
              <Card style={styles.statCard}>
                <View style={styles.statContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.secondary + '10' }]}>
                    <Calendar size={20} color={colors.secondary} />
                  </View>
                  <View>
                    <Text style={[styles.statLabel, { color: colors.subtext }]}>
                      Avg. per Milestone
                    </Text>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      {avgTimePerMilestone ? `${avgTimePerMilestone} days` : 'N/A'}
                    </Text>
                  </View>
                </View>
              </Card>
            </View>
            
            {analytics.completionTime !== null && (
              <Card style={styles.completionCard}>
                <Text style={[styles.completionTitle, { color: colors.text }]}>
                  Completion Time
                </Text>
                <Text style={[styles.completionValue, { color: colors.success }]}>
                  {analytics.completionTime} days
                </Text>
                <Text style={[styles.completionNote, { color: colors.subtext }]}>
                  {analytics.completionTime < 30 
                    ? "Great job completing this goal quickly!" 
                    : "This goal took some time, but you persisted!"}
                </Text>
              </Card>
            )}
            
            <Card style={styles.milestonesCard}>
              <Text style={[styles.milestonesTitle, { color: colors.text }]}>
                Milestone Completion
              </Text>
              
              {goalWithAnalytics.milestones.length > 0 ? (
                goalWithAnalytics.milestones.map(milestone => {
                  const completedDate = milestone.completedAt 
                    ? new Date(milestone.completedAt) 
                    : null;
                  const createdDate = new Date(milestone.createdAt);
                  const daysToComplete = completedDate 
                    ? Math.round((completedDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24))
                    : null;
                  
                  return (
                    <View key={milestone.id} style={styles.milestoneItem}>
                      <View style={styles.milestoneHeader}>
                        <View style={styles.milestoneStatus}>
                          <View 
                            style={[
                              styles.statusDot, 
                              { 
                                backgroundColor: milestone.completed 
                                  ? colors.success 
                                  : colors.subtext 
                              }
                            ]} 
                          />
                          <Text 
                            style={[
                              styles.milestoneTitle, 
                              { color: colors.text }
                            ]}
                          >
                            {milestone.title}
                          </Text>
                        </View>
                        
                        {milestone.completed && daysToComplete !== null && (
                          <Text style={[styles.milestoneDays, { color: colors.subtext }]}>
                            {daysToComplete} days
                          </Text>
                        )}
                      </View>
                      
                      {milestone.completed && milestone.completedAt && (
                        <Text style={[styles.milestoneDate, { color: colors.subtext }]}>
                          Completed on {formatDate(milestone.completedAt)}
                        </Text>
                      )}
                    </View>
                  );
                })
              ) : (
                <Text style={[styles.emptyMilestones, { color: colors.subtext }]}>
                  No milestones for this goal
                </Text>
              )}
            </Card>
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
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
  goalTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold as any,
    marginBottom: SPACING.sm,
  },
  dateInfo: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  dateItem: {
    marginRight: SPACING.lg,
  },
  dateLabel: {
    fontSize: FONTS.sizes.xs,
    marginBottom: 2,
  },
  dateValue: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  statCard: {
    width: (width - SPACING.md * 3) / 2,
    marginBottom: SPACING.sm,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    marginBottom: 2,
  },
  statValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.semibold as any,
  },
  completionCard: {
    marginBottom: SPACING.md,
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  completionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
    marginBottom: SPACING.xs,
  },
  completionValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold as any,
    marginBottom: SPACING.xs,
  },
  completionNote: {
    fontSize: FONTS.sizes.sm,
    textAlign: 'center',
  },
  milestonesCard: {
    marginBottom: SPACING.xl,
  },
  milestonesTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
    marginBottom: SPACING.md,
  },
  milestoneItem: {
    marginBottom: SPACING.md,
  },
  milestoneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  milestoneStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  milestoneTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
  },
  milestoneDays: {
    fontSize: FONTS.sizes.sm,
  },
  milestoneDate: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
    marginLeft: SPACING.md,
  },
  emptyMilestones: {
    textAlign: 'center',
    fontSize: FONTS.sizes.md,
  },
});