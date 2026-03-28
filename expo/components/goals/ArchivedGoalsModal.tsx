import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity,
  Modal,
  FlatList,
  Animated,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { X, Archive, RefreshCw, Trash2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Goal } from '@/types/goal';
import { EmptyState } from '@/components/ui/EmptyState';
import { GoalCard } from '@/components/goals/GoalCard';

interface ArchivedGoalsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ArchivedGoalsModal: React.FC<ArchivedGoalsModalProps> = ({
  visible,
  onClose,
}) => {
  const { colors } = useThemeStore();
  const { archivedGoals, restoreGoal, deleteGoal } = useGoalsStore();
  const router = useRouter();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isRestoring, setIsRestoring] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  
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
      
      // Simulate loading
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 800);
      
      return () => clearTimeout(timer);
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
  
  const handleRestoreGoal = (goalId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    setIsRestoring(goalId);
    
    // Simulate a brief loading state
    setTimeout(() => {
      restoreGoal(goalId);
      setIsRestoring(null);
    }, 500);
  };
  
  const handleDeleteGoal = (goalId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    
    Alert.alert(
      "Delete Goal",
      "Are you sure you want to permanently delete this goal? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setIsDeleting(goalId);
            
            // Simulate a brief loading state
            setTimeout(() => {
              deleteGoal(goalId);
              setIsDeleting(null);
            }, 500);
          }
        }
      ]
    );
  };
  
  const renderGoalItem = ({ item }: { item: Goal }) => (
    <View style={styles.goalItemContainer}>
      <GoalCard
        goal={item}
        onPress={() => {}}
        disabled={true}
      />
      
      <View style={styles.goalActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary + '10' }]}
          onPress={() => handleRestoreGoal(item.id)}
          disabled={isRestoring === item.id}
        >
          {isRestoring === item.id ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <>
              <RefreshCw size={16} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.primary }]}>
                Restore
              </Text>
            </>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.secondary + '10' }]}
          onPress={() => handleDeleteGoal(item.id)}
          disabled={isDeleting === item.id}
        >
          {isDeleting === item.id ? (
            <ActivityIndicator size="small" color={colors.secondary} />
          ) : (
            <>
              <Trash2 size={16} color={colors.secondary} />
              <Text style={[styles.actionText, { color: colors.secondary }]}>
                Delete
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
  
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
              <Archive size={24} color={colors.primary} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Archived Goals
              </Text>
            </View>
            <TouchableOpacity 
              onPress={handleClose}
              style={[styles.closeButton, { backgroundColor: colors.cardAlt }]}
            >
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </LinearGradient>
          
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.text }]}>
                Loading archived goals...
              </Text>
            </View>
          ) : archivedGoals.length === 0 ? (
            <EmptyState
              title="No Archived Goals"
              description="Goals you archive will appear here"
              icon={<Archive size={40} color={colors.primary} />}
              actionLabel="Close"
              onAction={handleClose}
              style={styles.emptyState}
            />
          ) : (
            <FlatList
              data={archivedGoals}
              renderItem={renderGoalItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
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
    height: '80%',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONTS.sizes.md,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
  },
  listContent: {
    padding: SPACING.md,
  },
  goalItemContainer: {
    marginBottom: SPACING.md,
  },
  goalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    paddingHorizontal: SPACING.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  actionText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium as any,
    marginLeft: SPACING.xs,
  },
});