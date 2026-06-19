import { Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';

type Props = {
  match: any;
  onEdit: (match: any) => void;
  onDelete: (id: any) => void;
};

export default function MatchActions({
  match,
  onEdit,
  onDelete,
}: Props) {
  const theme = useTheme();

  if (!match) return null;

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 15,
        alignItems: 'center',
      }}
    >
      <TouchableOpacity onPress={() => onEdit(match)}>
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

      <TouchableOpacity onPress={() => onDelete(match.id)}>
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
    </View>
  );
}