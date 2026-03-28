import React, { useState, useCallback } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Filter, Search, Target as TargetIcon } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { GoalCard } from '@/components/goals/GoalCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { GoalFormModal } from '@/components/goals/GoalFormModal';
import { Goal, GoalCategory } from '@/types/goal';
import { categories } from '@/mocks/categories';
import { CategoryPill } from '@/components/goals/CategoryPill';

export default function GoalsScreen() {
  const { colors } = useThemeStore();
  const { goals, addGoal } = useGoalsStore();
  const router = useRouter();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GoalCategory | 'all'>('all');
  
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
  
  // Filter goals based on search query and category
  const filteredGoals = useCallback(() => {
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
  
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={[colors.primary + '10', 'transparent']}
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
  );
  
  const renderSearchBar = () => (
    <Input
      placeholder="Search goals..."
      value={searchQuery}
      onChangeText={setSearchQuery}
      leftIcon={<Search size={20} color={colors.subtext} />}
      containerStyle={styles.searchContainer}
    />
  );
  
  const renderCategoryFilters = () => (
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
          onPress={() => setSelectedCategory('all')}
        />
        
        {categories.map((category) => (
          <CategoryPill
            key={category.id}
            category={category}
            selected={selectedCategory === category.id}
            onPress={() => setSelectedCategory(category.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
  
  const renderEmptyState = () => (
    <EmptyState
      title="No goals found"
      description={
        searchQuery || selectedCategory !== 'all'
          ? "Try adjusting your filters"
          : "Start by adding your first goal"
      }
      icon={<TargetIcon size={40} color={colors.primary} />}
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
  );
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filteredGoals()}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <GoalCard
            goal={item}
            onPress={handleGoalPress}
          />
        )}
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
      />
      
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
});