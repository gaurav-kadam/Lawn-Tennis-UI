import { Text, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';
import Button from '../ui/Button';

type Props = {
  onEdit?: () => void;
};

export default function OfficialsHeader({ onEdit }: Props) {
  const theme = useTheme();

  return (
    <View
      style={{
        marginBottom: 22,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        padding: theme.spacing.md,
        borderRadius: theme.spacing.md,
      }}
    >
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text
          style={{
            fontWeight: 'bold',
            color: theme.colors.textPrimary,
            fontSize: theme.typography.sizes.h2,
          }}
        >
          Officials
        </Text>

        <Text
          style={{
            color: theme.colors.textSecondary,
            marginTop: 4,
            fontSize: theme.typography.sizes.small,
          }}
        >
          Manage officials
        </Text>
      </View>

      
        <Button
          title="+ New Official"
          variant="outline"
          size="sm"
          onPress={onEdit}
        />
      
    </View>
  );
}