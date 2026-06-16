import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import Card from '@/components/ui/Card';
import { useTheme } from '@/theme/themeContext';

type Props = {
  players: any[];
  onEdit?: (player: any) => void;
  onDelete?: (id: any) => void;
};

export default function PlayerCardList({ players, onEdit, onDelete }: Props) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm || 12 }}>
      {players.map((player) => (
        <Card key={player.id} variant="elevated">
          <View style={{ padding: theme.spacing.md || 15 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, fontFamily: theme.typography.fontFamily }}>
              {player.name}
            </Text>

            <Text style={{ color: theme.colors.textSecondary, marginTop: 6, fontFamily: theme.typography.fontFamily }}>
              Age: {player.age || '—'} | Gender: {player.gender || '—'}
            </Text>

            <Text style={{ color: theme.colors.textSecondary, marginTop: 4, fontFamily: theme.typography.fontFamily }}>
              Weight: {player.weight || '—'} | Category: {player.category || '—'}
            </Text>

            <Text style={{ color: theme.colors.textSecondary, marginTop: 4, fontFamily: theme.typography.fontFamily }}>
              City: {player.city || '—'}
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 18, marginTop: 12 }}>
              <TouchableOpacity onPress={() => onEdit?.(player)}>
                <Text style={{ color: theme.colors.primary, fontWeight: 'bold', fontSize: 14, fontFamily: theme.typography.fontFamily }}>UPDATE</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => onDelete?.(player.id)}>
                <Text style={{ color: theme.colors.error, fontWeight: 'bold', fontSize: 14, fontFamily: theme.typography.fontFamily }}>DELETE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      ))}

      {players.length === 0 && (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Text style={{ color: theme.colors.textSecondary, fontFamily: theme.typography.fontFamily }}>
            No players registered yet.
          </Text>
        </View>
      )}
    </View>
  );
}