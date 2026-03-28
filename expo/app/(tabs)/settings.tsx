import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Switch, 
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Moon, 
  Sun, 
  Monitor, 
  Info, 
  Bell, 
  HelpCircle, 
  Mail, 
  Star, 
  Trash2,
  ChevronRight,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeStore } from '@/store/theme-store';
import { useGoalsStore } from '@/store/goals-store';
import { FONTS, SPACING } from '@/constants/theme';
import { Card } from '@/components/ui/Card';

export default function SettingsScreen() {
  const { colors, mode, setMode } = useThemeStore();
  const { goals, clearAllData } = useGoalsStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  
  const handleThemeChange = (newMode: 'light' | 'dark' | 'system') => {
    setMode(newMode);
  };
  
  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "Are you sure you want to delete all your goals? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            clearAllData();
            Alert.alert("Data Cleared", "All your goals have been deleted.");
          }
        }
      ]
    );
  };
  
  const renderSettingItem = (
    icon: React.ReactNode,
    title: string,
    subtitle?: string,
    rightElement?: React.ReactNode,
    onPress?: () => void
  ) => (
    <TouchableOpacity
      style={[
        styles.settingItem,
        { borderBottomColor: colors.divider }
      ]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.settingIconContainer, { backgroundColor: colors.cardAlt }]}>
        {icon}
      </View>
      
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>
            {subtitle}
          </Text>
        )}
      </View>
      
      {rightElement || (
        onPress && <ChevronRight size={20} color={colors.subtext} />
      )}
    </TouchableOpacity>
  );
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={[colors.primary + '20', 'transparent'] as [string, string]}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            <Text style={[styles.title, { color: colors.text }]}>
              Settings
            </Text>
          </LinearGradient>
        </View>
        
        {/* Appearance */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          APPEARANCE
        </Text>
        <Card style={styles.card}>
          {renderSettingItem(
            <Sun size={22} color={colors.warning} />,
            "Light Theme",
            undefined,
            <View style={styles.radioContainer}>
              <View 
                style={[
                  styles.radioOuter, 
                  { 
                    borderColor: mode === 'light' ? colors.primary : colors.border 
                  }
                ]}
              >
                {mode === 'light' && (
                  <View 
                    style={[
                      styles.radioInner, 
                      { backgroundColor: colors.primary }
                    ]} 
                  />
                )}
              </View>
            </View>,
            () => handleThemeChange('light')
          )}
          
          {renderSettingItem(
            <Moon size={22} color={colors.primary} />,
            "Dark Theme",
            undefined,
            <View style={styles.radioContainer}>
              <View 
                style={[
                  styles.radioOuter, 
                  { 
                    borderColor: mode === 'dark' ? colors.primary : colors.border 
                  }
                ]}
              >
                {mode === 'dark' && (
                  <View 
                    style={[
                      styles.radioInner, 
                      { backgroundColor: colors.primary }
                    ]} 
                  />
                )}
              </View>
            </View>,
            () => handleThemeChange('dark')
          )}
          
          {renderSettingItem(
            <Monitor size={22} color={colors.text} />,
            "System Default",
            "Follows your device theme",
            <View style={styles.radioContainer}>
              <View 
                style={[
                  styles.radioOuter, 
                  { 
                    borderColor: mode === 'system' ? colors.primary : colors.border 
                  }
                ]}
              >
                {mode === 'system' && (
                  <View 
                    style={[
                      styles.radioInner, 
                      { backgroundColor: colors.primary }
                    ]} 
                  />
                )}
              </View>
            </View>,
            () => handleThemeChange('system')
          )}
        </Card>
        
        {/* Notifications */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          NOTIFICATIONS
        </Text>
        <Card style={styles.card}>
          {renderSettingItem(
            <Bell size={22} color={colors.primary} />,
            "Push Notifications",
            "Receive reminders about your goals",
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={notificationsEnabled ? colors.primary : colors.subtext}
              ios_backgroundColor={colors.border}
            />
          )}
        </Card>
        
        {/* About */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          ABOUT
        </Text>
        <Card style={styles.card}>
          {renderSettingItem(
            <Info size={22} color={colors.primary} />,
            "App Version",
            "1.0.0"
          )}
          
          {renderSettingItem(
            <HelpCircle size={22} color={colors.primary} />,
            "Help & Support",
            "Get assistance with the app",
            undefined,
            () => {
              // Would open help screen
            }
          )}
          
          {renderSettingItem(
            <Mail size={22} color={colors.primary} />,
            "Contact Us",
            "Send us your feedback",
            undefined,
            () => {
              // Would open email
            }
          )}
          
          {renderSettingItem(
            <Star size={22} color={colors.warning} />,
            "Rate the App",
            "Let us know how we're doing",
            undefined,
            () => {
              // Would open app store rating
            }
          )}
        </Card>
        
        {/* Data */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          DATA
        </Text>
        <Card style={styles.card}>
          {renderSettingItem(
            <Trash2 size={22} color={colors.secondary} />,
            "Clear All Data",
            `Delete all ${goals.length} goals`,
            undefined,
            handleClearData
          )}
        </Card>
        
        {/* App Info */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Goal Tracker
          </Text>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            © {new Date().getFullYear()} All Rights Reserved
          </Text>
        </View>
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
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold as any,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.md,
  },
  card: {
    padding: 0,
    overflow: 'hidden',
    marginHorizontal: SPACING.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
  },
  settingIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.medium as any,
  },
  settingSubtitle: {
    fontSize: FONTS.sizes.sm,
    marginTop: 2,
  },
  radioContainer: {
    padding: SPACING.xs,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  footer: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: FONTS.sizes.sm,
    marginBottom: 4,
  },
});