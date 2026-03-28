import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity,
  RefreshControl,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, TrendingUp, CheckCircle, Clock, ListTodo, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { GoalCard } from '@/components/goals/GoalCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { GoalFormModal } from '@/components/goals/GoalFormModal';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import { Goal } from '@/types/goal';
import { getDaysRemaining } from '@/utils/helpers';
import { scheduleWeeklyProgressNotification } from '@/utils/notifications';

export default function HomeScreen() {
  const { colors } = useThemeStore();
  const { goals, addGoal, isLoading, setIsLoading } = useGoalsStore();
  const router = useRouter();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Set up weekly progress notification
  useEffect(() => {
    if (Platform.OS !== 'web') {
      scheduleWeeklyProgressNotification();
    }
  }, []);
  
  // Simulate loading state when first entering the screen
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [setIsLoading]);
  
  // Get in-progress goals
  const inProgressGoals = useMemo(() => {
    return goals.filter(goal => goal.status === 'in_progress');
  }, [goals]);
  
  // Get upcoming deadlines (next 7 days)
  const upcomingDeadlines = useMemo(() => {
    return goals
      .filter(goal => {
        if (goal.status === 'completed' || !goal.endDate) return false;
        const daysLeft = getDaysRemaining(goal.endDate);
        return daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
      })
      .sort((a, b) => {
        const daysA = getDaysRemaining(a.endDate) || 0;
        const daysB = getDaysRemaining(b.endDate) || 0;
        return daysA - daysB;
      });
  }, [goals]);
  
  // Get recently completed goals
  const recentlyCompleted = useMemo(() => {
    return goals
      .filter(goal => goal.status === 'completed')
      .sort((a, b) => {
        const dateA = new Date(a.completedAt || 0);
        const dateB = new Date(b.completedAt || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 3);
  }, [goals]);
  
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);
  
  const handleGoalPress = useCallback((goal: Goal) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/goal/${goal.id}`);
  }, [router]);
  
  const handleAddGoal = useCallback((goalData: Partial<Goal>) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    addGoal({
      ...goalData,
      milestones: [],
      status: 'not_started',
      progress: 0,
    } as any);
    setShowAddModal(false);
  }, [addGoal]);
  
  const renderSkeletons = () => (
    <>
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={[colors.primary + '20', 'transparent'] as [string, string]}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.header}>
            <View>
              <View style={{ width: 150, height: 28, marginBottom: 8 }}>
                <SkeletonCard />
              </View>
              <View style={{ width: 200, height: 16 }}>
                <SkeletonCard />
              </View>
            </View>
            
            <View style={{ width: 100, height: 40 }}>
              <SkeletonCard />
            </View>
          </View>
        </LinearGradient>
      </View>
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <TrendingUp size={20} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              In Progress
            </Text>
          </View>
        </View>
        
        <SkeletonCard />
        <SkeletonCard />
      </View>
    </>
  );
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {isLoading ? (
          renderSkeletons()
        ) : (
          <>
            <View style={styles.headerContainer}>
              <LinearGradient
                colors={[colors.primary + '20', 'transparent'] as [string, string]}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              >
                <View style={styles.header}>
                  <View>
                    <Text style={[styles.greeting, { color: colors.text }]}>
                      Hello there!
                    </Text>
                    <Text style={[styles.subtitle, { color: colors.subtext }]}>
                      Track your goals and achieve more
                    </Text>
                  </View>
                  
                  <Button
                    title="Add Goal"
                    onPress={() => setShowAddModal(true)}
                    icon={<Plus size={18} color="#FFFFFF" />}
                    size="sm"
                    gradient={true}
                  />
                </View>
              </LinearGradient>
            </View>
            
            {/* In Progress Goals */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <TrendingUp size={20} color={colors.primary} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    In Progress
                  </Text>
                </View>
                
                <TouchableOpacity 
                  onPress={() => router.push('/goals')}
                  style={styles.seeAllButton}
                >
                  <Text style={[styles.seeAll, { color: colors.primary }]}>
                    See All
                  </Text>
                  <ChevronRight size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
              
              {inProgressGoals.length > 0 ? (
                inProgressGoals.slice(0, 3).map(goal => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onPress={handleGoalPress}
                  />
                ))
              ) : (
                <EmptyState
                  title="No goals in progress"
                  description="Start working on your goals to see them here"
                  icon={<TrendingUp size={40} color={colors.primary} />}
                  actionLabel="Add Goal"
                  onAction={() => setShowAddModal(true)}
                />
              )}
            </View>
            
            {/* Upcoming Deadlines */}
            {upcomingDeadlines.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleContainer}>
                    <Clock size={20} color={colors.warning} />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      Upcoming Deadlines
                    </Text>
                  </View>
                </View>
                
                {upcomingDeadlines.slice(0, 2).map(goal => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onPress={handleGoalPress}
                  />
                ))}
              </View>
            )}
            
            {/* Recently Completed */}
            {recentlyCompleted.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleContainer}>
                    <CheckCircle size={20} color={colors.success} />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      Recently Completed
                    </Text>
                  </View>
                </View>
                
                {recentlyCompleted.slice(0, 2).map(goal => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onPress={handleGoalPress}
                  />
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
      
      <GoalFormModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddGoal}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    marginBottom: SPACING.lg,
  },
  headerGradient: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  greeting: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold as any,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    marginTop: 4,
  },
  section: {
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold as any,
    marginLeft: SPACING.xs,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAll: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
  },
});