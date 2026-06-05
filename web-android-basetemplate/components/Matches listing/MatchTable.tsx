import React, { useState } from 'react';

import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Pencil, Trash2 } from 'lucide-react-native';
import { useTheme } from '@/theme/themeContext';

export default function MatchesTable({
  matches,
  onEdit,
  onDelete,
}: any) {
  const theme = useTheme();

  const [hoveredRow, setHoveredRow] =
    useState<number | null>(null);

  return (
    <View style={{ width: '100%', alignSelf: 'center' }}>
      <View
        style={{
          width: '100%',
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
        {/* HEADER */}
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
          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            Date
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            Time
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1 }]}>
            Gender
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1.5 }]}>
            Team A
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1.5 }]}>
            Team B
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1.4 }]}>
            Digital Scorer
          </Text>

          <Text style={[styles.headerText(theme), { width: 100 }]}>
            Actions
          </Text>
        </View>

        {/* BODY */}
        <View style={{ maxHeight: 500 }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {matches?.length > 0 ? (
              matches.map((m: any, index: number) => {
                const isHovered = hoveredRow === m.id;

                return (
                  <View
                    key={m.id}
                    onMouseEnter={() => setHoveredRow(m.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: 14,
                      paddingHorizontal: 22,
                      borderBottomWidth:
                        index !== matches.length - 1 ? 1 : 0,
                      borderBottomColor: 'rgba(15,23,42,0.05)',
                      backgroundColor: isHovered
                        ? '#F8FAFC'
                        : '#FFFFFF',
                    }}
                  >
                    <Text style={[styles.cellText(theme), { flex: 1 }]}>
                      {m.match_date || '—'}
                    </Text>

                    <Text style={[styles.cellText(theme), { flex: 1 }]}>
                      {m.match_time || '—'}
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
                          {m.gender || '—'}
                        </Text>
                      </View>
                    </View>

                    <Text
                      numberOfLines={1}
                      style={[
                        styles.cellText(theme),
                        { flex: 1.5, fontWeight: '700' },
                      ]}
                    >
                      {m.red_player || '—'}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={[
                        styles.cellText(theme),
                        { flex: 1.5, fontWeight: '700' },
                      ]}
                    >
                      {m.blue_player || '—'}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={[styles.cellText(theme), { flex: 1.4 }]}
                    >
                      {m.digital_scorer || '—'}
                    </Text>

                    <View
                      style={{
                        width: 100,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 14,
                      }}
                    >
                      <TouchableOpacity onPress={() => onEdit(m)}>
                        <Pencil
                          size={16}
                          color="#4F46E5"
                          strokeWidth={2.3}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => onDelete(m.id)}>
                        <Trash2
                          size={16}
                          color="#EF4444"
                          strokeWidth={2.3}
                        />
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
                  No matches found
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