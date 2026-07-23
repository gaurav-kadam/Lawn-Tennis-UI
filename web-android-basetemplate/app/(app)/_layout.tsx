import { Ionicons } from '@expo/vector-icons';
import { Redirect, Stack, Tabs } from 'expo-router';
import { Platform } from 'react-native';

import { useTheme } from '@/theme/themeContext';
import { useAuth } from '../../context/AuthContext';

import '../global.css';
import MobileLayout from '../layouts/MobileLayout';
import WebLayout from '../layouts/web/WebLayout';

export default function AppLayout() {
  const { isLoggedIn, loading, role } = useAuth();
  const theme = useTheme();

  const isWeb = Platform.OS === 'web';
  const isScorer = role === 'Scorer';

  if (loading) return null;

  if (!isLoggedIn) {
    return <Redirect href="/login" />;
  }

  // Web should always use WebLayout + Stack
  // Do not switch based on screen width
  if (isWeb) {
    return (
      <WebLayout>
        <Stack screenOptions={{ headerShown: false }} />
      </WebLayout>
    );
  }

  const hiddenOptions: any = {
    href: null,
  };

  return (
    <MobileLayout>
      <Tabs
        initialRouteName={isScorer ? 'matches' : 'dashboard1'}
        screenOptions={({ route }) => ({
          headerShown: false,

          tabBarStyle: {
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 16,
            height: 72,
            borderRadius: 24,
            backgroundColor: theme.colors.surface,
            borderTopWidth: 0,
            paddingTop: 10,
            paddingBottom: 10,
            elevation: 10,
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 5,
            },
            shadowOpacity: 0.12,
            shadowRadius: 10,
          },

          tabBarItemStyle: {
            borderRadius: 18,
            marginHorizontal: 4,
          },

          tabBarIcon: ({ color, size }) => {
            let iconName: any = 'ellipse';

            if (route.name === 'dashboard1') iconName = 'home';
            else if (route.name === 'tournaments') iconName = 'trophy';
            else if (route.name === 'players') iconName = 'person';
            else if (route.name === 'officials') iconName = 'shield';
            else if (route.name === 'matches') iconName = 'list';
            else if (route.name === 'settings') iconName = 'settings';

            return (
              <Ionicons
                name={iconName}
                size={size}
                color={color}
              />
            );
          },
        })}
      >
        <Tabs.Screen
          name="dashboard1"
          options={{
            title: 'Home',
            ...(isScorer ? hiddenOptions : {}),
          }}
        />

        <Tabs.Screen
          name="tournaments"
          options={{
            title: 'Tournaments',
            ...(isScorer ? hiddenOptions : {}),
          }}
        />

        <Tabs.Screen
          name="players"
          options={{
            title: 'Players',
            ...(isScorer ? hiddenOptions : {}),
          }}
        />

        <Tabs.Screen
          name="officials"
          options={{
            title: 'Officials',
            ...(isScorer ? hiddenOptions : {}),
          }}
        />

        <Tabs.Screen
          name="matches"
          options={{
            title: 'Matches',
          }}
        />

        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
          }}
        />

        <Tabs.Screen name="teams" options={hiddenOptions} />
        <Tabs.Screen name="users" options={hiddenOptions} />
        <Tabs.Screen name="MatchScreen" options={hiddenOptions} />
        <Tabs.Screen name="dashboard" options={hiddenOptions} />

        <Tabs.Screen name="StartTennisMatch" options={hiddenOptions} />
        <Tabs.Screen name="TennisMatchScreen" options={hiddenOptions} />
      
      </Tabs>
    </MobileLayout>
  );
}
