import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Filter, Search, ListTodo } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { GoalCard } from '@/components/goals/GoalCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { GoalFormModal } from '@/components/goals/GoalFormModal';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import { Goal, GoalCategory } from '@/types/goal';
import { categories } from '@/mocks/categories';
import { CategoryPill } from '@/components/goals/CategoryPill';

export default function GoalsScreen() {
  const { colors } = useThemeStore();
  const { goals, addGoal, isLoading, setIsLoading } = useGoalsStore();
  const router = useRouter();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GoalCategory | 'all'>('all');
  
  // Simulate loading state when first entering the screen
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [setIsLoading]);
  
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
  
  const handleCategorySelect = useCallback((category: GoalCategory | 'all') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedCategory(category);
  }, []);
  
  // Filter goals based on search query and category
  const filteredGoals = useMemo(() => {
    return goals.filter(goal => {
      // Filter by search query
      const matchesSearch = 
        searchQuery === '' || 
        goal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        goal.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filter by category
      const matchesCategory = selectedCategory === 'all' || goal.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [goals, searchQuery, selectedCategory]);
  
  const renderHeader = useCallback(() => (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={[colors.primary + '10', 'transparent'] as [string, string]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Your Goals
          </Text>
          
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
  ), [colors]);
  
  const renderSearchBar = useCallback(() => (
    <Input
      placeholder="Search goals..."
      value={searchQuery}
      onChangeText={setSearchQuery}
      leftIcon={<Search size={20} color={colors.subtext} />}
      containerStyle={styles.searchContainer}
    />
  ), [searchQuery, colors.subtext]);
  
  const renderCategoryFilters = useCallback(() => (
    <View style={styles.categoriesContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScrollContent}
      >
        <CategoryPill
          category={{
            id: 'all' as GoalCategory,
            name: 'All',
            icon: Filter,
            color: colors.primary,
          }}
          selected={selectedCategory === 'all'}
          onPress={() => handleCategorySelect('all')}
        />
        
        {categories.map((category) => (
          <CategoryPill
            key={category.id}
            category={category}
            selected={selectedCategory === category.id}
            onPress={() => handleCategorySelect(category.id)}
          />
        ))}
      </ScrollView>
    </View>
  ), [selectedCategory, colors.primary, handleCategorySelect]);
  
  const renderEmptyState = useCallback(() => (
    <EmptyState
      title="No goals found"
      description={
        searchQuery || selectedCategory !== 'all'
          ? "Try adjusting your filters"
          : "Start by adding your first goal"
      }
      icon={<ListTodo size={40} color={colors.primary} />}
      actionLabel={
        searchQuery || selectedCategory !== 'all'
          ? "Clear Filters"
          : "Add Goal"
      }
      onAction={() => {
        if (searchQuery || selectedCategory !== 'all') {
          setSearchQuery('');
          setSelectedCategory('all');
        } else {
          setShowAddModal(true);
        }
      }}
      style={styles.emptyState}
    />
  ), [searchQuery, selectedCategory, colors.primary]);
  
  const renderItem = useCallback(({ item }: { item: Goal }) => (
    <GoalCard
      goal={item}
      onPress={handleGoalPress}
    />
  ), [handleGoalPress]);
  
  const renderSkeletons = useCallback(() => (
    <>
      {renderHeader()}
      {renderSearchBar()}
      {renderCategoryFilters()}
      <View style={styles.skeletonContainer}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </View>
    </>
  ), [renderHeader, renderSearchBar, renderCategoryFilters]);
  
  const keyExtractor = useCallback((item: Goal) => item.id, []);
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {isLoading ? (
        renderSkeletons()
      ) : (
        <FlatList
          data={filteredGoals}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={
            <>
              {renderHeader()}
              {renderSearchBar()}
              {renderCategoryFilters()}
            </>
          }
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          removeClippedSubviews={Platform.OS !== 'web'}
          getItemLayout={(data, index) => (
            {length: 180, offset: 180 * index, index}
          )}
        />
      )}
      
      <GoalFormModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddGoal}
      />
    </SafeAreaView>
  );
}

// ScrollView component for horizontal scrolling
const ScrollView = ({ children, ...props }: any) => {
  const { colors } = useThemeStore();
  
  return (
    <View style={[styles.scrollViewContainer, { borderColor: colors.border }]}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        {...props}
      >
        {children}
      </FlatList>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    marginBottom: SPACING.md,
  },
  headerGradient: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold as any,
  },
  searchContainer: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  scrollViewContainer: {
    borderBottomWidth: 1,
    marginBottom: SPACING.md,
  },
  categoriesContainer: {
    marginBottom: SPACING.md,
  },
  categoriesScrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  listContent: {
    paddingBottom: SPACING.xl,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
  },
  skeletonContainer: {
    padding: SPACING.xs,
  },
});