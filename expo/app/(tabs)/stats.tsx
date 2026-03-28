import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  CheckCircle, 
  Clock, 
  Target, 
  TrendingUp,
  Award,
  BarChart3,
  Briefcase,
  GraduationCap,
  Dumbbell,
  Heart,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { StatCard } from '@/components/stats/StatCard';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { calculateGoalStats } from '@/utils/helpers';
import { categories } from '@/mocks/categories';

export default function StatsScreen() {
  const { colors } = useThemeStore();
  const { goals } = useGoalsStore();
  const [refreshing, setRefreshing] = useState(false);
  
  const stats = calculateGoalStats(goals);
  
  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };
  
  // Get top categories
  const topCategories = Object.entries(stats.categoryBreakdown)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  
  // Get category info
  const getCategoryInfo = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId) || categories[categories.length - 1];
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
            <Text style={[styles.title, { color: colors.text }]}>
              Your Progress
            </Text>
          </LinearGradient>
        </View>
        
        {/* Overview Stats */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Goals"
            value={stats.totalGoals}
            icon={<Target size={16} color={colors.primary} />}
            color={colors.primary}
          />
          
          <StatCard
            title="Completed"
            value={stats.completedGoals}
            icon={<CheckCircle size={16} color={colors.success} />}
            color={colors.success}
          />
          
          <StatCard
            title="In Progress"
            value={stats.inProgressGoals}
            icon={<TrendingUp size={16} color={colors.warning} />}
            color={colors.warning}
          />
          
          <StatCard
            title="Not Started"
            value={stats.notStartedGoals}
            icon={<Clock size={16} color={colors.secondary} />}
            color={colors.secondary}
          />
        </View>
        
        {/* Completion Rate */}
        <Card style={styles.completionCard} gradient={true} gradientColors={[colors.primary + '10', colors.secondary + '05']}>
          <View style={styles.completionHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Completion Rate
            </Text>
            <Award size={20} color={colors.primary} />
          </View>
          
          <Text style={[styles.completionRate, { color: colors.primary }]}>
            {stats.completionRate}%
          </Text>
          
          <ProgressBar
            progress={stats.completionRate}
            height={12}
            style={styles.completionProgress}
            gradient={true}
          />
          
          <Text style={[styles.completionText, { color: colors.subtext }]}>
            {stats.completedGoals} of {stats.totalGoals} goals completed
          </Text>
        </Card>
        
        {/* Category Breakdown */}
        <Card style={styles.categoryCard}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Top Categories
            </Text>
            <BarChart3 size={20} color={colors.primary} />
          </View>
          
          {topCategories.length > 0 ? (
            topCategories.map(({ category, count }) => {
              const categoryInfo = getCategoryInfo(category);
              const Icon = categoryInfo.icon;
              
              return (
                <View key={category} style={styles.categoryItem}>
                  <View style={styles.categoryInfo}>
                    <View 
                      style={[
                        styles.categoryIcon, 
                        { backgroundColor: categoryInfo.color + '20' }
                      ]}
                    >
                      <Icon size={16} color={categoryInfo.color} />
                    </View>
                    <Text style={[styles.categoryName, { color: colors.text }]}>
                      {categoryInfo.name}
                    </Text>
                  </View>
                  
                  <Text style={[styles.categoryCount, { color: colors.subtext }]}>
                    {count} {count === 1 ? 'goal' : 'goals'}
                  </Text>
                </View>
              );
            })
          ) : (
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              No categories yet
            </Text>
          )}
        </Card>
        
        {/* Goal Status */}
        <Card style={styles.statusCard}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Goal Status
            </Text>
            <Target size={20} color={colors.primary} />
          </View>
          
          <View style={styles.statusBars}>
            <View style={styles.statusItem}>
              <View style={styles.statusLabelContainer}>
                <View 
                  style={[
                    styles.statusDot, 
                    { backgroundColor: colors.success }
                  ]} 
                />
                <Text style={[styles.statusLabel, { color: colors.text }]}>
                  Completed
                </Text>
              </View>
              <Text style={[styles.statusPercent, { color: colors.subtext }]}>
                {stats.totalGoals > 0 
                  ? Math.round((stats.completedGoals / stats.totalGoals) * 100) 
                  : 0}%
              </Text>
              <ProgressBar
                progress={stats.totalGoals > 0 
                  ? Math.round((stats.completedGoals / stats.totalGoals) * 100) 
                  : 0}
                color={colors.success}
                gradient={true}
              />
            </View>
            
            <View style={styles.statusItem}>
              <View style={styles.statusLabelContainer}>
                <View 
                  style={[
                    styles.statusDot, 
                    { backgroundColor: colors.warning }
                  ]} 
                />
                <Text style={[styles.statusLabel, { color: colors.text }]}>
                  In Progress
                </Text>
              </View>
              <Text style={[styles.statusPercent, { color: colors.subtext }]}>
                {stats.totalGoals > 0 
                  ? Math.round((stats.inProgressGoals / stats.totalGoals) * 100) 
                  : 0}%
              </Text>
              <ProgressBar
                progress={stats.totalGoals > 0 
                  ? Math.round((stats.inProgressGoals / stats.totalGoals) * 100) 
                  : 0}
                color={colors.warning}
                gradient={true}
              />
            </View>
            
            <View style={styles.statusItem}>
              <View style={styles.statusLabelContainer}>
                <View 
                  style={[
                    styles.statusDot, 
                    { backgroundColor: colors.secondary }
                  ]} 
                />
                <Text style={[styles.statusLabel, { color: colors.text }]}>
                  Not Started
                </Text>
              </View>
              <Text style={[styles.statusPercent, { color: colors.subtext }]}>
                {stats.totalGoals > 0 
                  ? Math.round((stats.notStartedGoals / stats.totalGoals) * 100) 
                  : 0}%
              </Text>
              <ProgressBar
                progress={stats.totalGoals > 0 
                  ? Math.round((stats.notStartedGoals / stats.totalGoals) * 100) 
                  : 0}
                color={colors.secondary}
                gradient={true}
              />
            </View>
          </View>
        </Card>
      </ScrollView>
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
    marginBottom: SPACING.md,
  },
  headerGradient: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold as any,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: SPACING.xs,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },
  completionCard: {
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.md,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold as any,
  },
  completionRate: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: FONTS.weights.bold as any,
    marginBottom: SPACING.sm,
  },
  completionProgress: {
    marginBottom: SPACING.sm,
  },
  completionText: {
    fontSize: FONTS.sizes.sm,
  },
  categoryCard: {
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  categoryName: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
  },
  categoryCount: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginVertical: SPACING.md,
  },
  statusCard: {
    marginBottom: SPACING.xl,
    marginHorizontal: SPACING.md,
  },
  statusBars: {
    marginTop: SPACING.xs,
  },
  statusItem: {
    marginBottom: SPACING.md,
  },
  statusLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.xs,
  },
  statusLabel: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
  },
  statusPercent: {
    fontSize: FONTS.sizes.sm,
    marginBottom: 4,
  },
});