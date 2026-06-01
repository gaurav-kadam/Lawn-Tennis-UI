import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@/theme/themeContext';
import { Pencil, Trash2 } from 'lucide-react-native';

type Props = {
  players: any[];
  onEdit: (player: any) => void;
  onDelete: (id: any) => void;
};

export default function PlayerTable({ players, onEdit, onDelete }: Props) {
  const theme = useTheme();


  return (
    <View style={{ width: '100%', alignSelf: 'center' }}>
      <View
        style={{
          flex: 1,
          minWidth: 1050,
          backgroundColor: '#FFFFFF',
          borderRadius: 18,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(15,23,42,0.06)',
          shadowColor: '#0F172A',
          shadowOpacity: 0.04,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 16,
            paddingHorizontal: 22,
            backgroundColor: '#FAFBFC',
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(15,23,42,0.06)',
          }}
        >
          <Text style={[styles.headerText(theme), { flex: 2.3 }]}>Player Name</Text>
          <Text style={[styles.headerText(theme), { flex: 1 }]}>Age</Text>
          <Text style={[styles.headerText(theme), { flex: 1 }]}>Gender</Text>
          <Text style={[styles.headerText(theme), { flex: 1 }]}>Weight</Text>
          <Text style={[styles.headerText(theme), { flex: 1.2 }]}>Category</Text>
          <Text style={[styles.headerText(theme), { flex: 1.2 }]}>City</Text>
          <Text style={[styles.headerText(theme), { width: 100 }]}>Actions</Text>
        </View>

        <View style={{ maxHeight: 500 }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {players.length > 0 ? (
              players.map((player, index) => {
                

                return (
                  <View
                    key={player.id}
                    
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: 14,
                      paddingHorizontal: 22,
                      borderBottomWidth: index !== players.length - 1 ? 1 : 0,
                      borderBottomColor: 'rgba(15,23,42,0.05)',
                      
                      transitionDuration: '120ms',
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        flex: 2.3,
                        fontSize: 14,
                        fontWeight: '700',
                        color: '#0F172A',
                        fontFamily: theme.typography.fontFamily,
                      }}
                    >
                      {player.name || '—'}
                    </Text>

                    <Text style={[styles.cellText(theme), { flex: 1 }]}>
                      {player.age || '—'}
                    </Text>

                    <View style={{ flex: 1 }}>
                      <View
                        style={{
                          alignSelf: 'flex-start',
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 999,
                          backgroundColor: '#EEF2FF',
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '600',
                            color: '#4F46E5',
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {player.gender || '—'}
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.cellText(theme), { flex: 1 }]}>
                      {player.weight || '—'}
                    </Text>

                    <Text style={[styles.cellText(theme), { flex: 1.2 }]}>
                      {player.category || '—'}
                    </Text>

                    <Text style={[styles.cellText(theme), { flex: 1.2 }]}>
                      {player.city || '—'}
                    </Text>

                    <View
                      style={{
                        width: 100,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 14,
                      }}
                    >
                      <TouchableOpacity onPress={() => onEdit(player)}>
                        <Pencil size={16} color="#4F46E5" strokeWidth={2.3} />
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => onDelete(player.id)}>
                        <Trash2 size={16} color="#EF4444" strokeWidth={2.3} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            ) : (
              <View
                style={{
                  paddingVertical: 70,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    color: '#64748B',
                    fontFamily: theme.typography.fontFamily,
                  }}
                >
                  No players found
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const styles = {
  headerText: (theme: any) => ({
    fontSize: 11,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.2,
    color: '#64748B',
    fontFamily: theme.typography.fontFamily,
  }),

  cellText: (theme: any) => ({
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500' as const,
    fontFamily: theme.typography.fontFamily,
  }),
};