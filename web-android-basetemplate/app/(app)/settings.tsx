import React from 'react';

import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/theme/themeContext';

export default function SettingsScreen() {
  const theme = useTheme();
  const { user, role, logout } = useAuth();

  const displayRole = role || 'Scorer';
  const roleLower = String(displayRole).toLowerCase();

  const isSupervisor = roleLower === 'supervisor';

  const permissions =
    roleLower === 'supervisor'
      ? [
          'Dashboard',
          'Tournaments',
          'Players',
          'Officials',
          'Matches',
          'User Management',
          'Settings',
        ]
      : roleLower === 'admin'
        ? [
            'Dashboard',
            'Tournaments',
            'Players',
            'Officials',
            'Matches',
            'Settings',
          ]
        : ['Matches', 'Settings'];

  const menuItems = [
    {
      title: 'Profile',
      icon: 'person-outline',
    },
    ...(isSupervisor
      ? [
          {
            title: 'User Management',
            icon: 'people-outline',
            route: '/users',
          },
        ]
      : []),
    {
      title: 'Tournament Settings',
      icon: 'trophy-outline',
    },
    {
      title: 'Notifications',
      icon: 'notifications-outline',
    },
    {
      title: 'Theme',
      icon: 'color-palette-outline',
    },
    {
      title: 'About App',
      icon: 'information-circle-outline',
    },
  ];

  return (
    <ScrollView
      contentContainerStyle={{
        padding: theme.spacing.lg,
        gap: theme.spacing.lg,
        backgroundColor: theme.colors.background,
      }}
    >
      
      <Card>
        <View style={{ alignItems: 'center' }}>
          <View
            style={{
              width: 90,
              height: 90,
              borderRadius: 999,
              backgroundColor: theme.colors.primary,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: theme.spacing.md,
            }}
          >
            <Ionicons name="person" size={42} color="#FFFFFF" />
          </View>

          <Text
            style={{
              fontSize: theme.typography.sizes.h2,
              fontWeight: '800',
              color: theme.colors.textPrimary,
            }}
          >
            {user?.name || 'Guest User'}
          </Text>

          <Text
            style={{
              marginTop: 4,
              color: theme.colors.textSecondary,
            }}
          >
            {user?.email || '—'}
          </Text>

          <Text
            style={{
              marginTop: 10,
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: theme.colors.primary,
              color: '#FFFFFF',
              fontWeight: '700',
              fontSize: 13,
              overflow: 'hidden',
            }}
          >
            {displayRole}
          </Text>
        </View>
      </Card>

      

      <Card>
        <View style={{ gap: theme.spacing.md }}>
          {menuItems.map((item: any, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                if (item.route) {
                  router.push(item.route);
                }
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: theme.spacing.sm,
                borderBottomWidth:
                  index !== menuItems.length - 1 ? 1 : 0,
                borderColor: theme.colors.border,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                }}
              >
                <Ionicons
                  name={item.icon as any}
                  size={22}
                  color={theme.colors.primary}
                />

                <Text
                  style={{
                    fontSize: theme.typography.sizes.body,
                    color: theme.colors.textPrimary,
                  }}
                >
                  {item.title}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.colors.textSecondary}
              />
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Button
        title="Logout"
        variant="danger"
        icon="log-out-outline"
        onPress={logout}
      />
    </ScrollView>
  );
}