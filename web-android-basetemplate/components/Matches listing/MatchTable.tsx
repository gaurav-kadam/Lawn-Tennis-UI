import React, { useRef, useState } from 'react';
import {
  Platform,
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
const TABLE_MIN_WIDTH = 1150;
const ROW_HEIGHT = 58;
const HEADER_HEIGHT = 54;

const columns = {
  date: 110,
  time: 100,
  gender: 110,
  duration: 110,
  team: 150,
  official: 170,
};

export default function MatchesTable({
  matches,
  officials = [],
  players = [],
  onEdit,
  onDelete,
  onStartMatch,
}: any) {
  const theme = useTheme();
  const isWeb = Platform.OS === 'web';

  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [showRightHint, setShowRightHint] = useState(true);

  const tableScrollRef = useRef<ScrollView>(null);
const actionScrollRef = useRef<ScrollView>(null);
const isSyncing = useRef(false);

const syncScroll = (target: 'table' | 'action', y: number) => {
  if (isSyncing.current) return;

  isSyncing.current = true;

  if (target === 'action') {
    actionScrollRef.current?.scrollTo({ y, animated: false });
  } else {
    tableScrollRef.current?.scrollTo({ y, animated: false });
  }

  setTimeout(() => {
    isSyncing.current = false;
  }, 0);
};

  const getPlayerName = (playerCode: any) => {
    const player = players.find(
      (item: any) => String(item.player_code) === String(playerCode)
    );

    return player?.name || playerCode || '—';
  };

  const getOfficialName = (officialId: any) => {
    const official = officials.find(
      (item: any) => String(item.id) === String(officialId)
    );

    if (!official) return '—';

    return `${official.first_name || ''} ${official.last_name || ''}`.trim() || '—';
  };

  const getMatchDuration = (ageCategory: any) => {
    return String(ageCategory).toUpperCase() === 'OPEN' ? '3 Min' : '2 Min';
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.card(theme)}>
        <View style={{ flexDirection: 'row' }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator
            style={{ flex: 1 }}
            scrollEventThrottle={16}
            onScroll={(event) => {
              const { contentOffset, layoutMeasurement, contentSize } =
                event.nativeEvent;

              const isAtRightEnd =
                contentOffset.x + layoutMeasurement.width >= contentSize.width - 20;

              setShowRightHint(!isAtRightEnd);
            }}
          >
            <View style={{ minWidth: TABLE_MIN_WIDTH }}>
              <View style={styles.headerRow(theme)}>
                <Text style={[styles.headerText(theme), { width: columns.date }]}>
                  Date
                </Text>

                <Text style={[styles.headerText(theme), { width: columns.time }]}>
                  Time
                </Text>

                <Text style={[styles.headerText(theme), { width: columns.gender }]}>
                  Gender
                </Text>

                <Text style={[styles.headerText(theme), { width: columns.duration }]}>
                  Duration
                </Text>

                <Text style={[styles.headerText(theme), { width: columns.team }]}>
                  Player A
                </Text>

                <Text style={[styles.headerText(theme), { width: columns.team }]}>
                  Player B
                </Text>

                <Text style={[styles.headerText(theme), { width: columns.official }]}>
                  Digital Scorer
                </Text>

                <View style={styles.refereeOneHeader}>
                  <Text style={styles.headerText(theme)}>
                    Referee 1
                  </Text>

                  {showRightHint && (
                    <Text style={styles.rightHintText(theme)}>
                      {'  >'}
                    </Text>
                  )}
                </View>

                <Text style={[styles.headerText(theme), { width: columns.official }]}>
                  Referee 2
                </Text>
              </View>

              <View style={{ maxHeight: TABLE_MAX_HEIGHT }}>
                <ScrollView
                  ref={tableScrollRef}
                  showsVerticalScrollIndicator={false}
                  scrollEventThrottle={16}
                  onScroll={(event) => {
                    syncScroll('action', event.nativeEvent.contentOffset.y);
                  }}
                >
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
                          style={styles.bodyRow(
                            theme,
                            isHovered,
                            index,
                            matches.length
                          )}
                        >
                          <Text
                            numberOfLines={1}
                            style={[styles.cellText(theme), { width: columns.date }]}
                          >
                            {m.match_date || '—'}
                          </Text>

                          <Text
                            numberOfLines={1}
                            style={[styles.cellText(theme), { width: columns.time }]}
                          >
                            {m.match_time || '—'}
                          </Text>

                          <View style={{ width: columns.gender }}>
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
                              { width: columns.duration },
                            ]}
                          >
                            {getMatchDuration(m.age_category)}
                          </Text>

                          <Text
                            numberOfLines={1}
                            style={[
                              styles.cellText(theme),
                              {
                                width: columns.team,
                                fontWeight: tokens.typography.weights.bold as any,
                              },
                            ]}
                          >
                            {getPlayerName(m.red_player)}
                          </Text>

                          <Text
                            numberOfLines={1}
                            style={[
                              styles.cellText(theme),
                              {
                                width: columns.team,
                                fontWeight: tokens.typography.weights.bold as any,
                              },
                            ]}
                          >
                            {getPlayerName(m.blue_player)}
                          </Text>

                          <Text
                            numberOfLines={1}
                            style={[
                              styles.cellText(theme),
                              { width: columns.official },
                            ]}
                          >
                            {m.digital_scorer_id
                              ? getOfficialName(m.digital_scorer_id)
                              : '—'}
                          </Text>

                          <Text
                            numberOfLines={1}
                            style={[
                              styles.cellText(theme),
                              { width: columns.official },
                            ]}
                          >
                            {m.referee_1_id
                              ? getOfficialName(m.referee_1_id)
                              : '—'}
                          </Text>

                          <Text
                            numberOfLines={1}
                            style={[
                              styles.cellText(theme),
                              { width: columns.official },
                            ]}
                          >
                            {m.referee_2_id
                              ? getOfficialName(m.referee_2_id)
                              : '—'}
                          </Text>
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
          </ScrollView>

          <View style={styles.fixedActionColumn(theme, isWeb)}>
            <View style={styles.actionHeader(theme)}>
              <Text style={styles.headerText(theme)}>Actions</Text>
            </View>

            <View style={{ maxHeight: TABLE_MAX_HEIGHT }}>
              <ScrollView
                ref={actionScrollRef}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={(event) => {
                  syncScroll('table', event.nativeEvent.contentOffset.y);
                }}
              >
                {matches?.length > 0 &&
                  matches.map((m: any, index: number) => {
                    const isHovered = hoveredRow === m.id;

                    return (
                      <View
                        key={`action-${m.id}`}
                        // @ts-ignore web hover only
                        onMouseEnter={() => setHoveredRow(m.id)}
                        // @ts-ignore web hover only
                        onMouseLeave={() => setHoveredRow(null)}
                        style={styles.actionBodyRow(
                          theme,
                          isHovered,
                          index,
                          matches.length
                        )}
                      >
                        <View style={styles.actionGroup}>
                          {onStartMatch && (
                            <TouchableOpacity
                              onPress={() => onStartMatch(m)}
                              style={styles.scoreButton(theme)}
                            >
                              <Text style={styles.scoreButtonText(theme)}>
                                Play
                              </Text>
                            </TouchableOpacity>
                          )}

                          {onEdit && (
                            <TouchableOpacity onPress={() => onEdit(m)}>
                              <Pencil
                                size={tokens.typography.sizes.body}
                                color={theme.colors.primary}
                                strokeWidth={2.3}
                              />
                            </TouchableOpacity>
                          )}

                          {onDelete && (
                            <TouchableOpacity onPress={() => onDelete(m.id)}>
                              <Trash2
                                size={tokens.typography.sizes.body}
                                color={theme.colors.error}
                                strokeWidth={2.3}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    );
                  })}
              </ScrollView>
            </View>
          </View>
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
    height: HEADER_HEIGHT,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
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
    height: ROW_HEIGHT,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: tokens.spacing.lg,
    borderBottomWidth: index !== total - 1 ? tokens.layout.dividerHeight : 0,
    borderBottomColor: theme.colors.border,
    backgroundColor: isHovered ? theme.colors.background : theme.colors.surface,
  }),

  fixedActionColumn: (theme: any, isWeb: boolean) => ({
    width: ACTION_WIDTH,
    backgroundColor: theme.colors.surface,
    borderLeftWidth: isWeb ? tokens.layout.dividerHeight : 0,
    borderLeftColor: theme.colors.border,
  }),

  actionHeader: (theme: any) => ({
    height: HEADER_HEIGHT,
    width: ACTION_WIDTH,
    justifyContent: 'center' as const,
    paddingHorizontal: tokens.spacing.lg,
    backgroundColor: theme.colors.secondary,
    borderBottomWidth: tokens.layout.dividerHeight,
    borderBottomColor: theme.colors.border,
  }),

  actionBodyRow: (
    theme: any,
    isHovered: boolean,
    index: number,
    total: number
  ) => ({
    height: ROW_HEIGHT,
    width: ACTION_WIDTH,
    justifyContent: 'center' as const,
    paddingHorizontal: tokens.spacing.lg,
    borderBottomWidth: index !== total - 1 ? tokens.layout.dividerHeight : 0,
    borderBottomColor: theme.colors.border,
    backgroundColor: isHovered ? theme.colors.background : theme.colors.surface,
  }),

  refereeOneHeader: {
    width: columns.official,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },

  rightHintText: (theme: any) => ({
    fontSize: tokens.typography.sizes.body,
    fontWeight: tokens.typography.weights.bold as any,
    color: theme.colors.primary,
    fontFamily: theme.typography.fontFamily,
    paddingRight: tokens.spacing.sm,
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
    width: ACTION_WIDTH - tokens.spacing.lg * 2,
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
    height: ROW_HEIGHT,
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