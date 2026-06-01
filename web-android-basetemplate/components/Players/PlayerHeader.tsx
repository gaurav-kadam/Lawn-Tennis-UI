import { Text, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';
import Button from '../ui/Button';

type Props = {
  onEdit: (value: boolean) => void;
};

export default function PlayerHeader({ onEdit }: Props) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginBottom: 24,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: 'rgba(15,23,42,0.06)',
        padding: theme.spacing.md,
        borderRadius: 18,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontWeight: 'bold',
            color: theme.colors.textPrimary,
            fontSize: theme.typography.sizes.h2,
          }}
        >
          Players
        </Text>

        <Text
          style={{
            color: theme.colors.textSecondary,
            marginTop: 4,
            fontSize: theme.typography.sizes.small,
          }}
        >
          Manage players
        </Text>
      </View>

      <Button
        title="+ New Player"
        variant="outline"
        size="sm"
        onPress={() => onEdit(true)}
      />
    </View>
  );
}