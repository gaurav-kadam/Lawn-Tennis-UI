import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Pencil, Trash2 } from 'lucide-react-native';

import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';

const ACTION_WIDTH = 170;
const TABLE_MAX_HEIGHT = 500;

export default function MatchesTable({
  matches,
  officials = [],
  onEdit,
  onDelete,
  onStartMatch,
}: any) {
  const theme = useTheme();
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  
  console.log('MATCH TABLE OFFICIALS:', officials);
  console.log('MATCH TABLE MATCHES:', matches);
  
  const getOfficialCode = (officialId: any) => {
  const official = officials.find(
    (item: any) => String(item.id) === String(officialId)
  );

  return official?.official_code || '—';
};

  return (
    <View style={styles.wrapper}>
      <View style={styles.card(theme)}>
        <View style={styles.headerRow(theme)}>
          <Text style={[styles.headerText(theme), { flex: 1 }]}>Date</Text>
          <Text style={[styles.headerText(theme), { flex: 1 }]}>Time</Text>
          <Text style={[styles.headerText(theme), { flex: 1 }]}>Gender</Text>
          <Text style={[styles.headerText(theme), { flex: 1.5 }]}>Team A</Text>
          <Text style={[styles.headerText(theme), { flex: 1.5 }]}>Team B</Text>
          <Text style={[styles.headerText(theme), { flex: 1.4 }]}>
            Digital Scorer
          </Text>
          <Text style={[styles.headerText(theme), { flex: 1.4 }]}>
            Referee 1
          </Text>

          <Text style={[styles.headerText(theme), { flex: 1.4 }]}>
            Referee 2
          </Text>
          <Text style={[styles.headerText(theme), { width: ACTION_WIDTH }]}>
            Actions
          </Text>
        </View>

        <View style={{ maxHeight: TABLE_MAX_HEIGHT }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {matches?.length > 0 ? (
              matches.map((m: any, index: number) => {
                const isHovered = hoveredRow === m.id;

                return (
                  <View
                    key={m.id}
                    // @ts-ignore web hover only
                    onMouseEnter={() => setHoveredRow(m.id)}
                    // @ts-ignore web hover only
                    onMouseLeave={() => setHoveredRow(null)}
                    style={styles.bodyRow(theme, isHovered, index, matches.length)}
                  >
                    <Text style={[styles.cellText(theme), { flex: 1 }]}>
                      {m.match_date || '—'}
                    </Text>

                    <Text style={[styles.cellText(theme), { flex: 1 }]}>
                      {m.match_time || '—'}
                    </Text>

                    <View style={{ flex: 1 }}>
                      <View style={styles.genderBadge(theme)}>
                        <Text style={styles.badgeText(theme)}>
                          {m.gender || '—'}
                        </Text>
                      </View>
                    </View>

                    <Text
                      numberOfLines={1}
                      style={[
                        styles.cellText(theme),
                        {
                          flex: 1.5,
                          fontWeight: tokens.typography.weights.bold as any,
                        },
                      ]}
                    >
                      {m.red_player || '—'}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={[
                        styles.cellText(theme),
                        {
                          flex: 1.5,
                          fontWeight: tokens.typography.weights.bold as any,
                        },
                      ]}
                    >
                      {m.blue_player || '—'}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={[styles.cellText(theme), { flex: 1.4 }]}
                    >
                      {m.digital_scorer_id ? getOfficialCode(m.digital_scorer_id) : '—'}
                    </Text>

                    <Text numberOfLines={1} style={[styles.cellText(theme), { flex: 1.4 }]}>
                      {m.referee_1_id ? getOfficialCode(m.referee_1_id) : '—'}
                    </Text>
                                        
                    <Text numberOfLines={1} style={[styles.cellText(theme), { flex: 1.4 }]}>
                      {m.referee_2_id ? getOfficialCode(m.referee_2_id) : '—'}
                    </Text>

                    <View style={styles.actionGroup}>
                      <TouchableOpacity
                        onPress={() => onStartMatch(m)}
                        style={styles.scoreButton(theme)}
                      >
                        <Text style={styles.scoreButtonText(theme)}>
                          Score
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => onEdit(m)}>
                        <Pencil
                          size={tokens.typography.sizes.body}
                          color={theme.colors.primary}
                          strokeWidth={2.3}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => onDelete(m.id)}>
                        <Trash2
                          size={tokens.typography.sizes.body}
                          color={theme.colors.error}
                          strokeWidth={2.3}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyWrapper}>
                <Text style={styles.emptyText(theme)}>No matches found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const styles = {
  wrapper: {
    width: '100%' as const,
    alignSelf: 'center' as const,
  },

  card: (theme: any) => ({
    width: '100%' as const,
    backgroundColor: theme.colors.surface,
    borderRadius: tokens.radius.lg,
    overflow: 'hidden' as const,
    borderWidth: tokens.layout.dividerHeight,
    borderColor: theme.colors.border,
    ...tokens.shadow.light,
  }),

  headerRow: (theme: any) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    backgroundColor: theme.colors.secondary,
    borderBottomWidth: tokens.layout.dividerHeight,
    borderBottomColor: theme.colors.border,
  }),

  bodyRow: (
    theme: any,
    isHovered: boolean,
    index: number,
    total: number
  ) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: tokens.spacing.sm + tokens.spacing.xs / 2,
    paddingHorizontal: tokens.spacing.lg,
    borderBottomWidth: index !== total - 1 ? tokens.layout.dividerHeight : 0,
    borderBottomColor: theme.colors.border,
    backgroundColor: isHovered ? theme.colors.background : theme.colors.surface,
  }),

  genderBadge: (theme: any) => ({
    alignSelf: 'flex-start' as const,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radius.round,
    backgroundColor: theme.colors.secondary,
  }),

  badgeText: (theme: any) => ({
    fontSize: tokens.typography.sizes.badge,
    fontWeight: tokens.typography.weights.medium as any,
    color: theme.colors.primary,
    fontFamily: theme.typography.fontFamily,
  }),

  actionGroup: {
    width: ACTION_WIDTH,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: tokens.spacing.md,
  },

  scoreButton: (theme: any) => ({
    backgroundColor: theme.colors.primary,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radius.sm,
  }),

  scoreButtonText: (theme: any) => ({
    color: theme.colors.textLight,
    fontSize: tokens.typography.sizes.badge,
    fontWeight: tokens.typography.weights.bold as any,
    fontFamily: theme.typography.fontFamily,
  }),

  emptyWrapper: {
    paddingVertical: tokens.spacing.xl * 2,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },

  emptyText: (theme: any) => ({
    fontSize: tokens.typography.sizes.small,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),

  headerText: (theme: any) => ({
    fontSize: tokens.typography.sizes.cooldownTimer,
    fontWeight: tokens.typography.weights.bold as any,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.2,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily,
  }),

  cellText: (theme: any) => ({
    fontSize: tokens.typography.sizes.tableText,
    color: theme.colors.textPrimary,
    fontWeight: tokens.typography.weights.medium as any,
    fontFamily: theme.typography.fontFamily,
  }),
};