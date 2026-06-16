import { Text, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';
import Button from '../ui/Button';

type Props = {
  onEdit?: () => void;
};

export default function PlayerHeader({ onEdit }: Props) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginBottom: 24,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        padding: theme.spacing.md,
        borderRadius: theme.spacing.md,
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
          onPress={onEdit}
        />
      
    </View>
  );
}