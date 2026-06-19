import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import AuthService from '../../../services/auth/auth.service';
import { useTheme } from '../../../theme/themeContext';

export default function Header({ onToggle }: any) {
  const theme = useTheme();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const roleName =
    user?.role?.role_name ||
    user?.role_name ||
    user?.role ||
    'Role';

  const userInitial =
    user?.name?.charAt(0)?.toUpperCase() || 'U';

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem('user');

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    };

    loadUser();
  }, []);

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      router.replace('/login');
    } catch (error) {
      console.log('Logout Error:', error);
    }
  };

  return (
    <View
      style={{
        height: 64,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing.lg,
        borderBottomWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
        zIndex: 100,
      }}
    >
      {/* LEFT */}
      <TouchableOpacity onPress={onToggle}>
        <Text
          style={{
            fontSize: theme.typography.sizes.h3,
            color: theme.colors.textPrimary,
          }}
        >
          ☰
        </Text>
      </TouchableOpacity>

      {/* CENTER */}
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.sizes.h3,
          fontWeight: '400',
          fontFamily: theme.typography.fontFamily,
        }}
      >
        Final Whistle
      </Text>

      {/* RIGHT USER CARD */}
      <View style={{ position: 'relative', alignItems: 'flex-end' }}>
        <TouchableOpacity
          onPress={() => setMenuOpen(!menuOpen)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.radius.lg,
            borderWidth: 1,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.background,
            shadowColor: theme.colors.textPrimary,
            shadowOpacity: 0.08,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            elevation: 3,
          }}
        >
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: theme.colors.primary,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: theme.colors.surface,
                fontWeight: '800',
                fontFamily: theme.typography.fontFamily,
              }}
            >
              {userInitial}
            </Text>
          </View>

          <View>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.sizes.body,
                fontWeight: '700',
                fontFamily: theme.typography.fontFamily,
              }}
            >
              {user?.name || 'User'}
            </Text>

            <Text
              style={{
                color: theme.colors.textSecondary,
                fontSize: theme.typography.sizes.caption,
                marginTop: 2,
                fontFamily: theme.typography.fontFamily,
              }}
            >
              {roleName}
            </Text>
          </View>

          
        </TouchableOpacity>

        {/* MENU */}
        {menuOpen && (
          <View
            style={{
              position: 'absolute',
              top: 58,
              right: 0,
              width: 190,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.sm,
              zIndex: 999,
              elevation: 10,
              shadowColor: theme.colors.textPrimary,
              shadowOpacity: 0.14,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
            }}
          >
            <TouchableOpacity
              onPress={() => {
                setMenuOpen(false);
                setDetailsOpen(true);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.xs,
                paddingVertical: theme.spacing.md,
                paddingHorizontal: theme.spacing.sm,
                borderRadius: theme.radius.md,
              }}
            >
              <User size={16} color={theme.colors.primary} />

              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontFamily,
                }}
              >
                User Details
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.sm,
                paddingVertical: theme.spacing.md,
                paddingHorizontal: theme.spacing.sm,
                borderRadius: theme.radius.md,
              }}
            >
              <LogOut size={16} color={theme.colors.error} />

              <Text
                style={{
                  color: theme.colors.error,
                  fontFamily: theme.typography.fontFamily,
                }}
              >
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* USER DETAILS MODAL */}
      <Modal transparent visible={detailsOpen} animationType="fade">
        <Pressable
          onPress={() => setDetailsOpen(false)}
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: theme.spacing.lg,
          }}
        >
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              {
                backgroundColor: theme.colors.textPrimary,
                opacity: 0.45,
              },
            ]}
          />

          <Pressable
            onPress={() => {}}
            style={{
              width: 380,
              maxWidth: '100%',
              backgroundColor: theme.colors.surface,
              borderRadius: theme.spacing.xl,
              padding: theme.spacing.xl,
            }}
          >
            <View   
              style={{
                alignItems: 'center',
                marginBottom: theme.spacing.xl,
              }}
            >
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: theme.colors.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: theme.spacing.md,
                }}
              >
                <Text
                  style={{
                    color: theme.colors.surface,
                    fontSize: theme.typography.sizes.h2,
                    fontWeight: '800',
                    fontFamily: theme.typography.fontFamily,
                  }}
                >
                  {userInitial}
                </Text>
              </View>

              <Text
                style={{
                  fontSize: theme.typography.sizes.h2,
                  fontWeight: '800',
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontFamily,
                }}
              >
                User Information
              </Text>
            </View>

            <InfoRow
              icon={<User size={18} color={theme.colors.primary} />}
              label="Name"
              value={user?.name || '-'}
              theme={theme}
            />

            <InfoRow
              icon={<Mail size={18} color={theme.colors.primary} />}
              label="Email"
              value={user?.email || '-'}
              theme={theme}
            />

            <InfoRow
              icon={<ShieldCheck size={18} color={theme.colors.primary} />}
              label="Role"
              value={roleName || '-'}
              theme={theme}
            />

            <TouchableOpacity
              onPress={() => setDetailsOpen(false)}
              style={{
                alignSelf: 'flex-end',
                backgroundColor: theme.colors.primary,
                paddingHorizontal: theme.spacing.xl,
                paddingVertical: theme.spacing.md,
                borderRadius: theme.radius.md,
                marginTop: theme.spacing.sm,
              }}
            >
              <Text
                style={{
                  color: theme.colors.surface,
                  fontWeight: '700',
                  fontFamily: theme.typography.fontFamily,
                }}
              >
                Close
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function InfoRow({ icon, label, value, theme }: any) {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: theme.spacing.md,
        padding: theme.spacing.md,
        borderRadius: theme.radius.lg,
        backgroundColor: theme.colors.background,
        marginBottom: theme.spacing.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
    >
      <View style={{ marginTop: 2 }}>{icon}</View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.sizes.caption,
            marginBottom: theme.spacing.xs,
            fontFamily: theme.typography.fontFamily,
          }}
        >
          {label}
        </Text>

        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.sizes.body,
            fontWeight: '700',
            fontFamily: theme.typography.fontFamily,
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}