import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import Card from '@/components/ui/Card';
import { useTheme } from '@/theme/themeContext';

type Props = {
  players: any[];
  onEdit: (player: any) => void;
  onDelete: (id: any) => void;
};

export default function PlayerTable({ players, onEdit, onDelete }: Props) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm || 12 }}>
      <View style={{ flexDirection: 'row', paddingHorizontal: theme.spacing.md || 15, marginBottom: theme.spacing.xs || 8 }}>
        <Text style={headerStyle(theme, 2)}>Player Name</Text>
        <Text style={headerStyle(theme, 0.8)}>Age</Text>
        <Text style={headerStyle(theme, 1)}>Gender</Text>
        <Text style={headerStyle(theme, 1)}>Weight</Text>
        <Text style={headerStyle(theme, 1.2)}>Category</Text>
        <Text style={headerStyle(theme, 1.2)}>City</Text>
        <View style={{ width: 130 }} />
      </View>

      {players.map((player) => (
        <Card key={player.id} variant="elevated">
          <View style={{ padding: theme.spacing.md || 15, flexDirection: 'row', alignItems: 'center' }}>
            <Text numberOfLines={1} style={dataStyle(theme, 2, true)}>{player.name}</Text>
            <Text numberOfLines={1} style={dataStyle(theme, 0.8)}>{player.age || '—'}</Text>
            <Text numberOfLines={1} style={dataStyle(theme, 1)}>{player.gender || '—'}</Text>
            <Text numberOfLines={1} style={dataStyle(theme, 1)}>{player.weight || '—'}</Text>
            <Text numberOfLines={1} style={dataStyle(theme, 1.2)}>{player.category || '—'}</Text>
            <Text numberOfLines={1} style={dataStyle(theme, 1.2)}>{player.city || '—'}</Text>

            <View style={{ flexDirection: 'row', gap: 15, width: 130, justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={() => onEdit(player)}>
                <Text style={{ color: theme.colors.primary, fontWeight: 'bold', fontSize: 14, fontFamily: theme.typography.fontFamily }}>UPDATE</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => onDelete(player.id)}>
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

function headerStyle(theme: any, flex: number) {
  return {
    flex,
    fontSize: 12,
    fontWeight: '600' as const,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    fontFamily: theme.typography.fontFamily,
  };
}

function dataStyle(theme: any, flex: number, bold = false) {
  return {
    flex,
    fontSize: bold ? 15 : 14,
    fontWeight: bold ? ('700' as const) : ('400' as const),
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
  };
}