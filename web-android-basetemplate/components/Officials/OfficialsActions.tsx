import { useTheme } from '@/theme/themeContext';
import { Text, TouchableOpacity, View } from 'react-native';

export default function OfficialsActions({
  official,
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();

  if (!official) return null;

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 15,
        alignItems: 'center',
      }}
    >
      {onEdit && (
        <TouchableOpacity onPress={() => onEdit(official)}>
          <Text
            style={{
              color: theme.colors.primary,
              fontWeight: '700',
              fontSize: 14,
              fontFamily: theme.typography.fontFamily,
            }}
          >
            UPDATE
          </Text>
        </TouchableOpacity>
      )}

      {onDelete && (
        <TouchableOpacity onPress={() => onDelete(official.id)}>
          <Text
            style={{
              color: theme.colors.error,
              fontWeight: '700',
              fontSize: 14,
              fontFamily: theme.typography.fontFamily,
            }}
          >
            DELETE
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}