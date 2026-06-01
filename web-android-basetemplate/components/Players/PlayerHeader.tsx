import React from 'react';
import { Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { usePlayers } from '@/hooks/useplayers';
import { useTheme } from '@/theme/themeContext';

type Props = {
  onEdit: (value: boolean) => void;
};

export default function PlayerHeader({ onEdit }: Props) {
  const theme = useTheme();
  const { players } = usePlayers();

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.lg || 20 }}>
      <View>
        <Text style={{ fontSize: 28, fontWeight: 'bold', color: theme.colors.textPrimary, fontFamily: theme.typography.fontFamily }}>
          Players ({players.length})
        </Text>

        <Text style={{ color: theme.colors.textSecondary, fontSize: 14, fontFamily: theme.typography.fontFamily, marginTop: 4 }}>
          Final Whistle
        </Text>
      </View>

      <View style={{ minWidth: 180 }}>
        <Button title="+ Add Player" onPress={() => onEdit(true)} />
      </View>
    </View>
  );
}