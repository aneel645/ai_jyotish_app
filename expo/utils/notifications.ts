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
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Goal Reminder',
        body: `Don't forget to work on your goal: ${goalTitle}`,
        data: { goalId },
      },
      trigger: {
        weekday: day + 1, // Notification API uses 1-7 for days (Sunday is 1)
        hour: hours,
        minute: minutes,
        repeats: true,
      },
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
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Weekly Progress Update',
      body: 'Check your goal progress for the week and plan for the week ahead!',
    },
    trigger: {
      weekday: 1, // Sunday
      hour: 9,
      minute: 0,
      repeats: true,
    },
    identifier: 'weekly-progress',
  });
};

// Schedule a daily motivation notification
export const scheduleDailyMotivationNotification = async (): Promise<void> => {
  if (Platform.OS === 'web') return;
  
  // Cancel any existing daily motivation notifications
  await Notifications.cancelScheduledNotificationAsync('daily-motivation');
  
  const motivationalQuotes = [
    "Progress is progress, no matter how small.",
    "Small steps lead to big achievements.",
    "Today's efforts are tomorrow's results.",
    "Consistency is the key to reaching your goals.",
    "Every day is a new opportunity to move forward.",
    "Your future self will thank you for today's efforts.",
    "Success is the sum of small efforts repeated daily.",
    "The only bad workout is the one that didn't happen.",
    "Don't stop when you're tired. Stop when you're done.",
    "The harder you work for something, the greater you'll feel when you achieve it."
  ];
  
  // Schedule for every day at 8 AM
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily Motivation',
      body: motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)],
    },
    trigger: {
      hour: 8,
      minute: 0,
      repeats: true,
    },
    identifier: 'daily-motivation',
  });
};

// Schedule a deadline approaching notification
export const scheduleDeadlineNotification = async (
  goalId: string,
  goalTitle: string,
  endDate: string,
  daysBeforeToNotify: number = 3
): Promise<void> => {
  if (Platform.OS === 'web') return;
  
  // Cancel any existing deadline notifications for this goal
  await Notifications.cancelScheduledNotificationAsync(`goal-deadline-${goalId}`);
  
  const deadlineDate = new Date(endDate);
  const notificationDate = new Date(deadlineDate);
  notificationDate.setDate(deadlineDate.getDate() - daysBeforeToNotify);
  
  // Only schedule if the notification date is in the future
  if (notificationDate > new Date()) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Deadline Approaching',
        body: `Your goal "${goalTitle}" is due in ${daysBeforeToNotify} days!`,
        data: { goalId },
      },
      trigger: notificationDate,
      identifier: `goal-deadline-${goalId}`,
    });
  }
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