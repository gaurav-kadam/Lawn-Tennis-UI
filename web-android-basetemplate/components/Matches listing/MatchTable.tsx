import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';
import { Pencil, Trash2 } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Tooltip from '@/components/ui/Tooltip';

const ACTION_WIDTH = 190;
const TABLE_MIN_WIDTH = 1550;
const ROW_HEIGHT = 58;
const HEADER_HEIGHT = 54;

// const columns = {
//   date: 120,
//   time: 100,
//   gender: 110,
//   format: 140,
//   team: 180,
//   official: 180,
// };

const columns = {
  date: 120,
  time: 100,
  gender: 110,
  type: 110,
  format: 140,
  team: 200,
  official: 180,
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

  const [hoveredRow, setHoveredRow] =
    useState<number | null>(null);

  const headerScrollRef =
    useRef<ScrollView>(null);

  // ============================================================
  // SYNC HEADER WITH BODY HORIZONTAL SCROLL
  // ============================================================

  const onBodyScroll = (e: any) => {
    headerScrollRef.current?.scrollTo({
      x: e.nativeEvent.contentOffset.x,
      animated: false,
    });
  };

  // ============================================================
  // PLAYER NAME
  // ============================================================

  const getPlayerName = (playerCode: any) => {
    if (
      playerCode === undefined ||
      playerCode === null ||
      playerCode === ''
    ) {
      return '—';
    }

    const player = players.find((item: any) => {
      const possibleIds = [
        item.player_code,
        item.id,
        item.player_id,
        item.code,
      ];

      return possibleIds.some(
        (id) => String(id) === String(playerCode)
      );
    });

    if (!player) {
      return String(playerCode);
    }

    return (
      player.player_name ||
      player.name ||
      `${player.first_name || ''} ${player.last_name || ''}`.trim() ||
      playerCode ||
      '—'
    );
  };

  // ============================================================
  // OFFICIAL NAME
  // ============================================================

  const getOfficialName = (officialId: any) => {
    if (
      officialId === undefined ||
      officialId === null ||
      officialId === ''
    ) {
      return '—';
    }

    const official = officials.find(
      (item: any) =>
        String(item.id) === String(officialId)
    );

    if (!official) {
      return '—';
    }

    // NEW BACKEND
    if (official.official_name) {
      return official.official_name;
    }

    // FRONTEND COMPATIBILITY
    if (official.name) {
      return official.name;
    }

    if (
      official.first_name ||
      official.last_name
    ) {
      return `${official.first_name || ''} ${
        official.last_name || ''
      }`.trim();
    }

    return '—';
  };

  // ============================================================
  // MATCH FORMAT
  // ============================================================

  const getMatchFormat = (match: any) => {
    const rawFormat = String(
      match?.match_format ||
      match?.matchFormat ||
      ''
    )
      .trim()
      .toUpperCase();

    if (rawFormat === 'BEST_OF_5') {
      return 'Best of 5';
    }

    if (rawFormat === 'BEST_OF_3') {
      return 'Best of 3';
    }

    // Fallback for old records
    const category = String(
      match?.match_category ||
      match?.age_category ||
      ''
    )
      .trim()
      .toUpperCase();

    if (category === 'OPEN') {
      return 'Open Singles';
    }

    if (category === 'JUNIOR') {
      return 'Junior Singles';
    }

    return '—';
  };

  // ============================================================
  // MATCH DATE
  // ============================================================

  const getMatchDate = (match: any) => {
    return (
      match?.match_date ||
      match?.matchDate ||
      match?.date ||
      '—'
    );
  };

  // ============================================================
  // MATCH TIME
  // ============================================================

  const getMatchTime = (match: any) => {
    return (
      match?.match_time ||
      match?.matchTime ||
      match?.time ||
      '—'
    );
  };

  // ============================================================
  // PLAYER A
  // ============================================================
const getPlayerA = (match: any) => {
  const matchType = String(
    match?.match_type ||
    match?.matchType ||
    'SINGLES'
  )
    .trim()
    .toUpperCase();

  const player1 =
    match?.player1_name ||
    match?.red_player_name ||
    getPlayerName(
      match?.player1 ||
      match?.red_player
    );

  if (matchType !== 'DOUBLES') {
    return player1;
  }

  const player2 =
    match?.player2_name ||
    match?.blue_player_name ||
    getPlayerName(
      match?.player2 ||
      match?.blue_player
    );

  return `${player1} / ${player2}`;
};

  // ============================================================
  // PLAYER B
  // ============================================================

 const getPlayerB = (match: any) => {
  const matchType = String(
    match?.match_type ||
    match?.matchType ||
    'SINGLES'
  )
    .trim()
    .toUpperCase();

  if (matchType !== 'DOUBLES') {
    return (
      match?.player2_name ||
      match?.blue_player_name ||
      getPlayerName(
        match?.player2 ||
        match?.blue_player
      )
    );
  }

  const player3 =
    match?.player3_name ||
    getPlayerName(match?.player3);

  const player4 =
    match?.player4_name ||
    getPlayerName(match?.player4);

  return `${player3} / ${player4}`;
};

const getMatchType = (match: any) => {
  const rawType = String(
    match?.match_type ||
    match?.matchType ||
    'SINGLES'
  )
    .trim()
    .toUpperCase();

  return rawType === 'DOUBLES'
    ? 'DOUBLES'
    : 'SINGLES';
};
  // ============================================================
  // RENDER
  // ============================================================

  return (
    <View style={styles.wrapper}>
      <View style={styles.card(theme)}>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <View style={styles.headerRow(theme)}>

          <ScrollView
            ref={headerScrollRef}
            horizontal
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            style={{ flex: 1 }}
          >
            <View
              style={{
                width: TABLE_MIN_WIDTH,
                flexDirection: 'row',
                paddingHorizontal:
                  tokens.spacing.lg,
              }}
            >
              <Text
                style={[
                  styles.headerText(theme),
                   { width: columns.team },
                 ]}
              >
              Side A
            </Text>

            <Text
              style={[
                styles.headerText(theme),
                { width: columns.team },
              ]}
            >
              Side B
            </Text>

              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.date },
                ]}
              >
                Date
              </Text>

              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.time },
                ]}
              >
                Time
              </Text>

              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.gender },
                ]}
              >
                Gender
              </Text>
              
              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.type },
                ]}
              >
                Type
              </Text>
              
              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.format },
                ]}
              >
                Format
              </Text>

              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.official },
                ]}
              >
                Digital Scorer
              </Text>

              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.official },
                ]}
              >
                Referee 1
              </Text>

              <Text
                style={[
                  styles.headerText(theme),
                  { width: columns.official },
                ]}
              >
                Referee 2
              </Text>
            </View>
          </ScrollView>

          {(onEdit ||
            onDelete ||
            onStartMatch) && (
            <View
              style={styles.actionHeaderCell(theme)}
            >
              <Text
                style={styles.headerText(theme)}
              >
                Actions
              </Text>
            </View>
          )}
        </View>

        {/* =====================================================
            BODY
        ===================================================== */}

        <View
          style={{
            flexDirection: 'row',
            width: '100%',
          }}
        >

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator
            style={{ flex: 1 }}
            onScroll={onBodyScroll}
            scrollEventThrottle={16}
          >
            <View
              style={{
                width: TABLE_MIN_WIDTH,
                flexDirection: 'column',
              }}
            >

              {matches?.length > 0 ? (

                matches.map(
                  (m: any, index: number) => {

                    const isHovered =
                      hoveredRow === m.id;

                    return (
                      <View
                        key={m.id}
                        // @ts-ignore
                        onMouseEnter={() =>
                          setHoveredRow(m.id)
                        }
                        // @ts-ignore
                        onMouseLeave={() =>
                          setHoveredRow(null)
                        }
                        style={styles.bodyRow(
                          theme,
                          isHovered,
                          index,
                          matches.length
                        )}
                      >

                        {/* PLAYER A */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.team,
                              fontWeight: '700',
                            },
                          ]}
                        >
                          {getPlayerA(m)}
                        </Text>

                        {/* PLAYER B */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.team,
                              fontWeight: '700',
                            },
                          ]}
                        >
                          {getPlayerB(m)}
                        </Text>

                        {/* DATE */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.date,
                            },
                          ]}
                        >
                          {getMatchDate(m)}
                        </Text>

                        {/* TIME */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.time,
                            },
                          ]}
                        >
                          {getMatchTime(m)}
                        </Text>

                        {/* GENDER */}

                        <View
                          style={{
                            width:
                              columns.gender,
                          }}
                        >
                          <View
                            style={styles.genderBadge(
                              theme
                            )}
                          >
                            <Text
                              style={styles.badgeText(
                                theme
                              )}
                            >
                              {m?.gender || '—'}
                            </Text>
                          </View>
                        </View>
                        <View
                          style={{
                            width: columns.type,
                          }}
                        >
                          <View
                            style={styles.matchTypeBadge(
                              theme,
                              getMatchType(m)
                            )}
                          >
                            <Text
                              style={styles.matchTypeBadgeText(
                                theme,
                                getMatchType(m)
                              )}
                            >
                              {getMatchType(m)}
                            </Text>
                          </View>
                        </View>

                        {/* FORMAT */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.format,
                            },
                          ]}
                        >
                          {getMatchFormat(m)}
                        </Text>

                        {/* DIGITAL SCORER */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.official,
                            },
                          ]}
                        >
                          {getOfficialName(
                            m?.digital_scorer_id
                          )}
                        </Text>

                        {/* REFEREE 1 */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.official,
                            },
                          ]}
                        >
                          {getOfficialName(
                            m?.referee_1_id
                          )}
                        </Text>

                        {/* REFEREE 2 */}

                        <Text
                          numberOfLines={1}
                          style={[
                            styles.cellText(theme),
                            {
                              width:
                                columns.official,
                            },
                          ]}
                        >
                          {getOfficialName(
                            m?.referee_2_id
                          )}
                        </Text>

                      </View>
                    );
                  }
                )

              ) : (

                <View
                  style={styles.emptyWrapper}
                >
                  <Text
                    style={styles.emptyText(theme)}
                  >
                    No matches found
                  </Text>
                </View>

              )}

            </View>
          </ScrollView>

          {/* ===================================================
              ACTIONS
          =================================================== */}

          {(onEdit ||
            onDelete ||
            onStartMatch) && (

            <View
              style={styles.fixedActionColumn(
                theme
              )}
            >

              {matches?.length > 0 &&
                matches.map(
                  (
                    m: any,
                    index: number
                  ) => {

                    const isHovered =
                      hoveredRow === m.id;

                    const isCompleted =
                      m.is_completed === true ||
                      m.is_completed === 1 ||
                      m.is_completed === '1' ||
                      Boolean(m.winner);

                    return (
                      <View
                        key={`action-${m.id}`}
                        // @ts-ignore
                        onMouseEnter={() =>
                          setHoveredRow(m.id)
                        }
                        // @ts-ignore
                        onMouseLeave={() =>
                          setHoveredRow(null)
                        }
                        style={styles.actionBodyRow(
                          theme,
                          isHovered,
                          index,
                          matches.length
                        )}
                      >

                        <View
                          style={styles.actionGroup}
                        >

                          {onStartMatch && (
                            <TouchableOpacity
                              onPress={() =>
                                onStartMatch(
                                  m,
                                  isCompleted
                                )
                              }
                              style={[
                                styles.scoreButton(
                                  theme
                                ),
                                isCompleted && {
                                  backgroundColor:
                                    theme.colors
                                      .success,
                                },
                              ]}
                            >
                              <Text
                                style={styles.scoreButtonText(
                                  theme
                                )}
                              >
                                {isCompleted
                                  ? 'View'
                                  : 'Play'}
                              </Text>
                            </TouchableOpacity>
                          )}

                          {onEdit && (
                            <Tooltip label="Edit match">
                              <TouchableOpacity
                                onPress={() =>
                                  onEdit(m)
                                }
                              >
                                <Pencil
                                  size={16}
                                  color={
                                    theme.colors
                                      .primary
                                  }
                                  strokeWidth={2.3}
                                />
                              </TouchableOpacity>
                            </Tooltip>
                          )}

                          {onDelete && (
                            <Tooltip label="Delete match">
                              <TouchableOpacity
                                onPress={() =>
                                  onDelete(m.id)
                                }
                              >
                                <Trash2
                                  size={16}
                                  color={
                                    theme.colors
                                      .error
                                  }
                                  strokeWidth={2.3}
                                />
                              </TouchableOpacity>
                            </Tooltip>
                          )}

                        </View>

                      </View>
                    );
                  }
                )}

            </View>
          )}

        </View>

      </View>
    </View>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = {
  wrapper: {
    width: '100%' as const,
    alignSelf: 'center' as const,
  },

  card: (theme: any) => ({
    width: '100%' as const,
    backgroundColor:
      theme.colors.surface,
    borderRadius:
      tokens.radius.lg,
    borderWidth:
      tokens.layout.dividerHeight,
    borderColor:
      theme.colors.border,
    ...tokens.shadow.light,
  }),

  headerRow: (theme: any) => ({
    height: HEADER_HEIGHT,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor:
      theme.colors.secondary,
    borderBottomWidth:
      tokens.layout.dividerHeight,
    borderBottomColor:
      theme.colors.border,
    borderTopLeftRadius:
      tokens.radius.lg,
    borderTopRightRadius:
      tokens.radius.lg,
    position: 'sticky' as any,
    top: 0,
    zIndex: 10,
  }),

  actionHeaderCell: (theme: any) => ({
    width: ACTION_WIDTH,
    height: HEADER_HEIGHT,
    justifyContent: 'center' as const,
    paddingHorizontal:
      tokens.spacing.lg,
    borderLeftWidth:
      tokens.layout.dividerHeight,
    borderLeftColor:
      theme.colors.border,
    ...Platform.select({
      web: {
        boxShadow:
          '-2px 0px 8px rgba(0,0,0,0.04)',
      },
      default: {},
    }),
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
    paddingHorizontal:
      tokens.spacing.lg,
    borderBottomWidth:
      index !== total - 1
        ? tokens.layout.dividerHeight
        : 0,
    borderBottomColor:
      theme.colors.border,
    backgroundColor:
      isHovered
        ? theme.colors.background
        : theme.colors.surface,
  }),

  fixedActionColumn: (theme: any) => ({
    width: ACTION_WIDTH,
    backgroundColor:
      theme.colors.surface,
    borderLeftWidth:
      tokens.layout.dividerHeight,
    borderLeftColor:
      theme.colors.border,
    flexDirection: 'column' as const,
    ...Platform.select({
      web: {
        boxShadow:
          '-2px 0px 8px rgba(0,0,0,0.04)',
      },
      default: {},
    }),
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
    paddingHorizontal:
      tokens.spacing.lg,
    borderBottomWidth:
      index !== total - 1
        ? tokens.layout.dividerHeight
        : 0,
    borderBottomColor:
      theme.colors.border,
    backgroundColor:
      isHovered
        ? theme.colors.background
        : theme.colors.surface,
  }),

  genderBadge: (theme: any) => ({
    alignSelf: 'flex-start' as const,
    paddingHorizontal:
      tokens.spacing.sm,
    paddingVertical:
      tokens.spacing.xs,
    borderRadius:
      tokens.radius.round,
    backgroundColor:
      theme.colors.secondary,
  }),

  badgeText: (theme: any) => ({
    fontSize: 12,
    fontWeight: '500' as const,
    color: theme.colors.primary,
  }),
matchTypeBadge: (theme: any, matchType: string) => ({
  alignSelf: 'flex-start' as const,
  paddingHorizontal: tokens.spacing.sm,
  paddingVertical: tokens.spacing.xs,
  borderRadius: tokens.radius.round,
  backgroundColor:
    matchType === 'DOUBLES'
      ? theme.colors.primary
      : theme.colors.secondary,
}),

matchTypeBadgeText: (theme: any, matchType: string) => ({
  fontSize: 11,
  fontWeight: '700' as const,
  color:
    matchType === 'DOUBLES'
      ? theme.colors.textLight
      : theme.colors.primary,
}),

  actionGroup: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: tokens.spacing.md,
  },

  scoreButton: (theme: any) => ({
    backgroundColor:
      theme.colors.primary,
    paddingHorizontal:
      tokens.spacing.sm,
    paddingVertical:
      tokens.spacing.xs,
    borderRadius:
      tokens.radius.sm,
  }),

  scoreButtonText: (theme: any) => ({
    color:
      theme.colors.textLight,
    fontSize: 12,
    fontWeight: '700' as const,
  }),

  emptyWrapper: {
    height: ROW_HEIGHT,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },

  emptyText: (theme: any) => ({
    fontSize: 13,
    color:
      theme.colors.textSecondary,
  }),

  headerText: (theme: any) => ({
    fontSize: 12,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.2,
    color:
      theme.colors.textSecondary,
  }),

  cellText: (theme: any) => ({
    fontSize: 14,
    color:
      theme.colors.textPrimary,
    fontWeight: '500' as const,
  }),
};