import { useTheme } from '@/components/useTheme';
import { Tabs } from 'expo-router';
import { FileText, User } from 'lucide-react-native';
import i18n from '../../lib/i18n';

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          borderTopColor: colors.surface,
          backgroundColor: colors.surface,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: i18n.t('home.title'),
          tabBarIcon: ({ color }) => <FileText size={24} color={color} />,
          tabBarLabel: i18n.t('home.tabDocuments') || 'Documents',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: i18n.t('settings.title'),
          tabBarIcon: ({ color }) => <User size={24} color={color} />,
          tabBarLabel: i18n.t('home.tabProfile') || 'Profil',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text, // Fallback
        }}
      />
    </Tabs>
  );
}
