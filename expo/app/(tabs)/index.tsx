import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity,
  RefreshControl,
  ImageBackground,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, TrendingUp, CheckCircle, Clock, Target, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { GoalCard } from '@/components/goals/GoalCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { GoalFormModal } from '@/components/goals/GoalFormModal';
import { Goal } from '@/types/goal';
import { getDaysRemaining } from '@/utils/helpers';

export default function HomeScreen() {
  const { colors } = useThemeStore();
  const { goals, addGoal } = useGoalsStore();
  const router = useRouter();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Get in-progress goals
  const inProgressGoals = goals.filter(goal => goal.status === 'in_progress');
  
  // Get upcoming deadlines (next 7 days)
  const upcomingDeadlines = goals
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
  
  // Get recently completed goals
  const recentlyCompleted = goals
    .filter(goal => goal.status === 'completed')
    .sort((a, b) => {
      const dateA = new Date(a.completedAt || 0);
      const dateB = new Date(b.completedAt || 0);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 3);
  
  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };
  
  const handleGoalPress = (goal: Goal) => {
    router.push(`/goal/${goal.id}`);
  };
  
  const handleAddGoal = (goalData: Partial<Goal>) => {
    addGoal({
      ...goalData,
      milestones: [],
      status: 'not_started',
      progress: 0,
    } as any);
    setShowAddModal(false);
  };
  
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
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={[colors.primary + '20', 'transparent']}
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