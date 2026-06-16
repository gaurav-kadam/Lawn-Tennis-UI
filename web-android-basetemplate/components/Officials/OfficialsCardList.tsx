import { Text, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';
import Card from '../ui/Card';
import OfficialsActions from './OfficialsActions';

type Props = {
  tournaments?: any[];
  officials?: any[];
  onEdit?: (official: any) => void;
  onDelete?: (id: any) => void;
};

export default function OfficialsCardList({
  tournaments,
  officials,
  onEdit,
  onDelete,
}: Props) {
  const theme = useTheme();

  const data = officials || tournaments || [];
  const canShowActions = Boolean(onEdit || onDelete);

  const getFullName = (item: any) =>
    `${item.first_name || ''} ${item.last_name || ''}`.trim() || '—';

  return (
    <View style={{ gap: 14 }}>
      {data.map((official: any) => (
        <Card key={official.id} variant="elevated">
          <View style={{ padding: 16, gap: 12 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily,
              }}
            >
              {getFullName(official)}
            </Text>

            <View style={{ gap: 6 }}>
              <Text style={styles.label(theme)}>
                Email: {official.email || '—'}
              </Text>

              <Text style={styles.label(theme)}>
                Phone: {official.phone_no || '—'}
              </Text>

              <Text style={styles.label(theme)}>
                State: {official.state || '—'}
              </Text>

              <Text style={styles.label(theme)}>
                Gender: {official.gender || '—'}
              </Text>

              <Text style={styles.label(theme)}>
                Status:{' '}
                {official.is_active === true
                  ? 'Active'
                  : official.is_active === false
                    ? 'Inactive'
                    : '—'}
              </Text>
            </View>

            {canShowActions && (
              <OfficialsActions
                official={official}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            )}
          </View>
        </Card>
      ))}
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