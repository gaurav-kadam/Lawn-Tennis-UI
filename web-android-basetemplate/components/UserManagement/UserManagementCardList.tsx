import { Text, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';
import Card from '../ui/Card';
import UserManagementActions from './UserManagementActions';

export default function UserManagementCardList({
  tournaments,
  users,
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();

  const data = users || tournaments || [];

  const getRole = (user: any) =>
    user?.role_name ||
    user?.role?.role_name ||
    user?.role ||
    '—';

  return (
    <View style={{ gap: 14 }}>
      {data.map((user: any) => (
        <Card key={user.id} variant="elevated">
          <View style={{ padding: 16, gap: 12 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily,
              }}
            >
              {user.name || '—'}
            </Text>

            <View style={{ gap: 6 }}>
              <Text style={styles.label(theme)}>
                Email: {user.email || '—'}
              </Text>

              <Text style={styles.label(theme)}>
                Role: {getRole(user)}
              </Text>

              <Text style={styles.label(theme)}>
                Status:{' '}
                {user.is_active === true
                  ? 'Active'
                  : user.is_active === false
                    ? 'Inactive'
                    : '—'}
              </Text>
            </View>

            <UserManagementActions
              tournament={user}
              user={user}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </View>
        </Card>
      ))}

      {data.length === 0 && (
        <Card variant="elevated">
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={styles.label(theme)}>
              No users found.
            </Text>
          </View>
        </Card>
      )}
    </View>
  );
}

const styles = {
  label: (theme: any) => ({
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),
};