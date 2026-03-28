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
  Animated,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Filter, Search, ListTodo, SlidersHorizontal, X, Archive } from 'lucide-react-native';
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
import { FilterModal } from '@/components/goals/FilterModal';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import { Goal, GoalCategory, GoalStatus, GoalPriority } from '@/types/goal';
import { categories } from '@/mocks/categories';
import { CategoryPill } from '@/components/goals/CategoryPill';
import { ArchivedGoalsModal } from '@/components/goals/ArchivedGoalsModal';

const { width } = Dimensions.get('window');
const ITEM_HEIGHT = 180; // Approximate height of a goal card

export default function GoalsScreen() {
  const { colors } = useThemeStore();
  const { 
    goals, 
    addGoal, 
    isLoading, 
    setIsLoading,
    activeFilters,
    setFilter,
    clearFilters,
    getFilteredGoals,
  } = useGoalsStore();
  
  const router = useRouter();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showArchivedModal, setShowArchivedModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GoalCategory | 'all'>('all');
  
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const translateYAnim = React.useRef(new Animated.Value(50)).current;
  
  // Simulate loading state when first entering the screen
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
      
      // Start animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        })
      ]).start();
    }, 800);
    return () => clearTimeout(timer);
  }, []);
  
  // Update search filter when search query changes
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setFilter({ search: searchQuery });
    }, 300);
    
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);
  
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
    setFilter({ category: category === 'all' ? null : category });
  }, [setFilter]);
  
  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setFilter({ search: '' });
  }, [setFilter]);
  
  const handleApplyFilters = useCallback((filters: {
    status?: GoalStatus | null;
    priority?: GoalPriority | null;
  }) => {
    setFilter(filters);
    setShowFilterModal(false);
  }, [setFilter]);
  
  const handleClearFilters = useCallback(() => {
    clearFilters();
    setSelectedCategory('all');
    setSearchQuery('');
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [clearFilters]);
  
  // Get filtered goals
  const filteredGoals = useMemo(() => {
    return getFilteredGoals();
  }, [getFilteredGoals, activeFilters]);
  
  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      activeFilters.category !== undefined && activeFilters.category !== null ||
      activeFilters.status !== undefined && activeFilters.status !== null ||
      activeFilters.priority !== undefined && activeFilters.priority !== null ||
      (activeFilters.search !== undefined && activeFilters.search !== '')
    );
  }, [activeFilters]);
  
  const renderHeader = useCallback(() => (
    <Animated.View 
      style={[
        styles.headerContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: translateYAnim }]
        }
      ]}
    >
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
          
          <View style={styles.headerButtons}>
            <TouchableOpacity
              onPress={() => setShowArchivedModal(true)}
              style={[styles.iconButton, { backgroundColor: colors.cardAlt }]}
            >
              <Archive size={18} color={colors.text} />
            </TouchableOpacity>
            
            <Button
              title="Add Goal"
              onPress={() => setShowAddModal(true)}
              icon={<Plus size={18} color="#FFFFFF" />}
              size="sm"
              gradient={true}
              animated={true}
            />
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  ), [colors, fadeAnim, translateYAnim]);
  
  const renderSearchBar = useCallback(() => (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: translateYAnim }]
      }}
    >
      <View style={styles.searchContainer}>
        <Input
          placeholder="Search goals..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Search size={20} color={colors.subtext} />}
          rightIcon={
            searchQuery ? (
              <TouchableOpacity onPress={handleClearSearch}>
                <X size={20} color={colors.subtext} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => setShowFilterModal(true)}>
                <SlidersHorizontal size={20} color={colors.subtext} />
              </TouchableOpacity>
            )
          }
          containerStyle={styles.searchInputContainer}
        />
        
        {hasActiveFilters && (
          <TouchableOpacity 
            onPress={handleClearFilters}
            style={[styles.clearFiltersButton, { borderColor: colors.border }]}
          >
            <X size={14} color={colors.primary} />
            <Text style={[styles.clearFiltersText, { color: colors.primary }]}>
              Clear Filters
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  ), [searchQuery, colors, hasActiveFilters, fadeAnim, translateYAnim, handleClearSearch, handleClearFilters]);
  
  const renderCategoryFilters = useCallback(() => (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: translateYAnim }]
      }}
    >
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
    </Animated.View>
  ), [selectedCategory, colors.primary, handleCategorySelect, fadeAnim, translateYAnim]);
  
  const renderEmptyState = useCallback(() => (
    <EmptyState
      title="No goals found"
      description={
        hasActiveFilters
          ? "Try adjusting your filters"
          : "Start by adding your first goal"
      }
      icon={<ListTodo size={40} color={colors.primary} />}
      actionLabel={
        hasActiveFilters
          ? "Clear Filters"
          : "Add Goal"
      }
      onAction={() => {
        if (hasActiveFilters) {
          handleClearFilters();
        } else {
          setShowAddModal(true);
        }
      }}
      style={styles.emptyState}
    />
  ), [hasActiveFilters, colors.primary, handleClearFilters]);
  
  const renderItem = useCallback(({ item, index }: { item: Goal, index: number }) => {
    // Calculate animation delay based on index
    const delay = Math.min(index * 100, 500);
    
    return (
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: translateYAnim }]
        }}
      >
        <GoalCard
          goal={item}
          onPress={handleGoalPress}
          animated={true}
        />
      </Animated.View>
    );
  }, [handleGoalPress, fadeAnim, translateYAnim]);
  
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
  
  const getItemLayout = useCallback(
    (_data: any, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );
  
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
          getItemLayout={getItemLayout}
        />
      )}
      
      <GoalFormModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddGoal}
      />
      
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={handleApplyFilters}
        initialFilters={{
          status: activeFilters.status || null,
          priority: activeFilters.priority || null,
        }}
      />
      
      <ArchivedGoalsModal
        visible={showArchivedModal}
        onClose={() => setShowArchivedModal(false)}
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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  searchInputContainer: {
    flex: 1,
    marginBottom: 0,
  },
  clearFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 16,
    borderWidth: 1,
  },
  clearFiltersText: {
    fontSize: FONTS.sizes.xs,
    marginLeft: 4,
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