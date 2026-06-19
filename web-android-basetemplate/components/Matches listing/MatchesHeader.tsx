import { Text, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';

import Button from '../ui/Button';

export default function MatchesHeader({
  onEdit,
}: any) {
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
      <View
        style={{
          flex: 1,

          justifyContent: 'center',
        }}
      >
        <Text
          style={{
            fontWeight: 'bold',

            color: theme.colors.textPrimary,

            fontSize: theme.typography.sizes.h3,
          }}
        >
          Matches
        </Text>

        <Text
          style={{
            color: theme.colors.textSecondary,

            marginTop: 4,

            fontSize:
              theme.typography.sizes.small,
          }}
        >
          Manage matches
        </Text>
      </View>

      <View>
        <Button
          title="+ New Match"
          variant="outline"
          size="sm"
          onPress={() => onEdit(true)}
        />
      </View>
    </View>
  );
}