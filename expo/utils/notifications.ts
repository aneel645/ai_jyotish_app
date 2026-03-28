import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Request notification permissions
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'web') {
    // Web doesn't support notifications in the same way
    return true;
  }
  
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    return false;
  }
  
  return true;
};

// Configure notification handler
export const configureNotifications = () => {
  if (Platform.OS === 'web') return;
  
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
};

// Schedule a goal reminder
export const scheduleGoalReminder = async (
  goalId: string,
  goalTitle: string,
  days: number[],
  time: string
): Promise<void> => {
  if (Platform.OS === 'web') return;
  
  // Cancel any existing notifications for this goal
  await cancelGoalReminder(goalId);
  
  // Parse time
  const [hours, minutes] = time.split(':').map(Number);
  
  // Schedule notifications for each selected day
  for (const day of days) {
    const identifier = `goal-reminder-${goalId}-day-${day}`;
    
    const trigger: Notifications.NotificationTriggerInput = {
      type: 'calendar',
      weekday: day + 1, // Notification API uses 1-7 for days (Sunday is 1)
      hour: hours,
      minute: minutes,
      repeats: true,
    };
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Goal Reminder',
        body: `Don't forget to work on your goal: ${goalTitle}`,
        data: { goalId },
      },
      trigger,
      identifier,
    });
  }
};

// Cancel a goal reminder
export const cancelGoalReminder = async (goalId: string): Promise<void> => {
  if (Platform.OS === 'web') return;
  
  const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
  
  const goalNotifications = scheduledNotifications.filter(
    notification => notification.identifier.startsWith(`goal-reminder-${goalId}`)
  );
  
  for (const notification of goalNotifications) {
    await Notifications.cancelScheduledNotificationAsync(notification.identifier);
  }
};

// Schedule a weekly progress notification
export const scheduleWeeklyProgressNotification = async (): Promise<void> => {
  if (Platform.OS === 'web') return;
  
  // Cancel any existing weekly notifications
  await Notifications.cancelScheduledNotificationAsync('weekly-progress');
  
  // Schedule for Sunday at 9 AM
  const trigger: Notifications.NotificationTriggerInput = {
    type: 'calendar',
    weekday: 1, // Sunday
    hour: 9,
    minute: 0,
    repeats: true,
  };
  
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Weekly Progress Update',
      body: 'Check your goal progress for the week and plan for the week ahead!',
    },
    trigger,
    identifier: 'weekly-progress',
  });
};

// Handle notification response
export const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
  const data = response.notification.request.content.data;
  
  if (data?.goalId) {
    // Here you would navigate to the goal detail screen
    // This would typically be handled in your navigation setup
    console.log(`Navigate to goal: ${data.goalId}`);
  }
};