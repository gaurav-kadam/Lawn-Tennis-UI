import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

type Props = {
  matches: any[];
  players: any[];
  loading: boolean;
  error?: string;
};

// ─── Round inference ──────────────────────────────────────────────────────────
// Used when backend provides a round field. Currently the API does not return
// one, so the component falls back to grouping by age_category + gender.

const ROUND_ORDER_MAP: Record<string, number> = {
  'round 1': 1, r1: 1,
  'round 2': 2, r2: 2,
  'round 3': 3, r3: 3,
  'round 4': 4, r4: 4,
  'quarter final': 5, quarterfinal: 5, qf: 5,
  'semi final': 6, semifinal: 6, sf: 6,
  final: 7, f: 7,
};

const ROUND_DISPLAY_MAP: Record<string, string> = {
  r1: 'Round 1', r2: 'Round 2', r3: 'Round 3', r4: 'Round 4',
  qf: 'Quarter Final', 'quarter final': 'Quarter Final', quarterfinal: 'Quarter Final',
  sf: 'Semi Final', 'semi final': 'Semi Final', semifinal: 'Semi Final',
  final: 'Final', f: 'Final',
};

function getRoundKey(match: any): string {
  const raw =
    match.round ??
    match.round_name ??
    match.round_no ??
    match.stage ??
    match.round_label ??
    '';
  return String(raw).trim().toLowerCase();
}

function getRoundDisplayName(key: string): string {
  return (
    ROUND_DISPLAY_MAP[key.toLowerCase()] ||
    key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

function getRoundOrder(key: string): number {
  return ROUND_ORDER_MAP[key.toLowerCase()] ?? 99;
}

// ─── Category label helper ────────────────────────────────────────────────────

function categoryLabel(match: any): string {
  const age = match.age_category
    ? String(match.age_category).replace(/_/g, ' ')
    : 'General';
  const gender = match.gender || '';
  return gender ? `${age} — ${gender}` : age;
}

// ─── Auto-bracket generation ──────────────────────────────────────────────────
// Given sorted matches (by match_no asc), assigns them to bracket rounds by
// working backwards from the Final: last 1 match → Final, previous 2 → SF,
// previous 4 → QF, remainder → Round 1.

const AUTO_ROUND_NAMES = [
  'Final',
  'Semi Final',
  'Quarter Final',
  'Round of 16',
  'Round of 32',
  'Round of 64',
];

function autoGenerateBracket(
  sortedMatches: any[]
): Array<{ label: string; matches: any[] }> {
  const n = sortedMatches.length;
  if (n === 0) return [];
  if (n === 1) return [{ label: 'Final', matches: sortedMatches }];

  const rounds: Array<{ label: string; matches: any[] }> = [];
  let pool = [...sortedMatches];
  let nameIdx = 0;
  let roundSize = 1;

  while (pool.length > 0) {
    const label =
      nameIdx < AUTO_ROUND_NAMES.length
        ? AUTO_ROUND_NAMES[nameIdx]
        : `Round ${AUTO_ROUND_NAMES.length - nameIdx + 1}`;

    if (pool.length <= roundSize) {
      // All remaining go to this round (partial round due to byes)
      rounds.unshift({ label, matches: pool });
      pool = [];
    } else {
      // Take the last `roundSize` entries for this round
      const roundMatches = pool.splice(pool.length - roundSize, roundSize);
      rounds.unshift({ label, matches: roundMatches });
      nameIdx++;
      roundSize *= 2;
    }
  }

  return rounds;
}

// ─── Bracket validation ───────────────────────────────────────────────────────
// A Champion is declared only when the entire knockout hierarchy is logically
// valid. Four rules must all pass:
//   1. Every match in every round has exactly one valid winner (RED or BLUE).
//   2. The final round contains exactly one match.
//   3. Each round's match count correctly halves into the next round
//      (accounts for byes with Math.ceil).
//   4. Every winner from round N appears as a participant in round N+1
//      (skipped gracefully when next-round slots are still TBD / unpopulated).

type BracketValidation = { valid: boolean; champion: string | null };

function validateBracket(
  rounds: Array<{ label: string; matches: any[] }>,
  getPlayerName: (code: any) => string
): BracketValidation {
  if (rounds.length === 0) return { valid: false, champion: null };

  // Rule 1 — every match in every round must have a declared winner
  for (const round of rounds) {
    for (const match of round.matches) {
      const side = match.winner ? String(match.winner).toUpperCase() : '';
      if (side !== 'RED' && side !== 'BLUE') return { valid: false, champion: null };
    }
  }

  // Rule 2 — the final round must be exactly one match
  const finalRound = rounds[rounds.length - 1];
  if (finalRound.matches.length !== 1) return { valid: false, champion: null };

  // Rules 3 & 4 — validate inter-round advancement for every consecutive pair
  for (let i = 0; i < rounds.length - 1; i++) {
    const current = rounds[i];
    const next = rounds[i + 1];

    // Rule 3: winners from `current` fill slots in `next` (halving with bye support)
    const expectedNextSize = Math.ceil(current.matches.length / 2);
    if (next.matches.length !== expectedNextSize) return { valid: false, champion: null };

    // Rule 4: collect winner codes from current round
    const winnerCodes = current.matches.map((m: any) => {
      const side = String(m.winner).toUpperCase();
      return String(side === 'RED' ? m.red_player : m.blue_player);
    });

    // Collect participant codes from next round
    const nextParticipants = new Set<string>();
    for (const m of next.matches) {
      if (m.red_player) nextParticipants.add(String(m.red_player));
      if (m.blue_player) nextParticipants.add(String(m.blue_player));
    }

    // Only enforce advancement check when next-round slots are actually populated.
    // If they contain only TBD/undefined values, the API hasn't filled them yet;
    // skipping avoids false negatives for live tournaments.
    const nextIsPopulated =
      nextParticipants.size > 0 &&
      ![...nextParticipants].every(
        (p) => !p || p === 'undefined' || p === 'null'
      );

    if (nextIsPopulated) {
      for (const code of winnerCodes) {
        if (code && code !== 'undefined' && !nextParticipants.has(code)) {
          return { valid: false, champion: null };
        }
      }
    }
  }

  // All rules passed — extract champion from the single final match
  const finalMatch = finalRound.matches[0];
  const winningSide = String(finalMatch.winner).toUpperCase();
  const winnerCode = winningSide === 'RED' ? finalMatch.red_player : finalMatch.blue_player;
  return { valid: true, champion: getPlayerName(winnerCode) };
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function TournamentDrawsTab({ matches, players, loading, error }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const getPlayerName = (playerCode: any): string => {
    if (!playerCode) return 'TBD';
    const player = players.find((item: any) => {
      const ids = [item.player_code, item.id, item.player_id, item.code];
      return ids.some((id) => String(id) === String(playerCode));
    });
    if (!player) return 'TBD';
    return (
      player.name ||
      `${player.first_name || ''} ${player.last_name || ''}`.trim() ||
      player.player_name ||
      String(playerCode)
    );
  };

  // Detect whether backend provides round information
  const hasRoundData = useMemo(
    () => matches.some((m) => getRoundKey(m) !== ''),
    [matches]
  );

  // Detect whether backend provides winner information
  const hasWinnerData = useMemo(
    () => matches.some((m) => m.winner),
    [matches]
  );

  // ── Path A: backend has round + winner → full bracket by round ──────────────
  const roundGroups = useMemo(() => {
    if (!hasRoundData) return [];

    const grouped: Record<string, any[]> = {};
    for (const match of matches) {
      const key = getRoundKey(match) || 'round 1';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(match);
    }

    return Object.entries(grouped)
      .sort(([a], [b]) => getRoundOrder(a) - getRoundOrder(b))
      .map(([key, roundMatches]) => ({
        key,
        label: getRoundDisplayName(key),
        matches: [...roundMatches].sort(
          (a: any, b: any) => (Number(a.match_no) || 0) - (Number(b.match_no) || 0)
        ),
      }));
  }, [matches, hasRoundData]);

  // Champion for Path A — validated through the full bracket hierarchy.
  const champion = useMemo((): string | null => {
    if (!roundGroups.length || !hasWinnerData) return null;
    return validateBracket(roundGroups, getPlayerName).champion;
  }, [roundGroups, hasWinnerData, players]);

  // ── Path B: no round data → auto-generate bracket per category ──────────────
  const categoryGroups = useMemo(() => {
    if (hasRoundData) return [];

    // Group by age_category + gender
    const grouped: Record<string, any[]> = {};
    for (const match of matches) {
      const key = categoryLabel(match);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(match);
    }

    return Object.entries(grouped).map(([label, catMatches]) => {
      const sorted = [...catMatches].sort(
        (a: any, b: any) => (Number(a.match_no) || 0) - (Number(b.match_no) || 0)
      );
      const rounds = autoGenerateBracket(sorted);

      // Category champion — validated through the full bracket hierarchy.
      const { champion: categoryChampion } = validateBracket(rounds, getPlayerName);

      return { label, rounds, champion: categoryChampion };
    });
  }, [matches, hasRoundData, players]);

  // ── Loading / error / empty ─────────────────────────────────────────────────

  if (loading) {
    return (
      <View style={styles.centeredState}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centeredState}>
        <Text style={[styles.errorText, { color: theme.colors.error }]}>{error}</Text>
      </View>
    );
  }

  if (!matches.length) {
    return (
      <View style={[styles.emptyBox, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
          No match data available for this tournament.
        </Text>
      </View>
    );
  }

  // ── Path A: full bracket (round + winner data available) ────────────────────

  if (hasRoundData) {
    if (isMobile) {
      return (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.mobileContainer}>
            {roundGroups.map((round, i) => (
              <View key={round.key}>
                <RoundHeader label={round.label} theme={theme} />
                <View style={styles.mobileMatchList}>
                  {round.matches.map((match: any, j: number) => (
                    <MatchCard
                      key={match.id ?? j}
                      match={match}
                      getPlayerName={getPlayerName}
                      theme={theme}
                    />
                  ))}
                </View>
                {i < roundGroups.length - 1 && (
                  <View style={styles.mobileConnector}>
                    <Text style={[styles.connectorArrow, { color: theme.colors.textSecondary }]}>↓</Text>
                  </View>
                )}
              </View>
            ))}
            {champion && <ChampionBox name={champion} />}
          </View>
        </ScrollView>
      );
    }

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.desktopBracket}>
            {roundGroups.map((round, i) => (
              <View key={round.key} style={styles.desktopRoundWrapper}>
                <View style={styles.desktopColumn}>
                  <RoundHeader label={round.label} theme={theme} />
                  <View style={styles.desktopMatchList}>
                    {round.matches.map((match: any, j: number) => (
                      <MatchCard
                        key={match.id ?? j}
                        match={match}
                        getPlayerName={getPlayerName}
                        theme={theme}
                      />
                    ))}
                  </View>
                </View>
                {i < roundGroups.length - 1 && (
                  <View style={styles.desktopConnector}>
                    <Text style={[styles.connectorArrow, { color: theme.colors.textSecondary }]}>→</Text>
                  </View>
                )}
              </View>
            ))}
            {champion && (
              <View style={styles.desktopRoundWrapper}>
                <View style={styles.desktopColumn}>
                  <RoundHeader label="Champion" color={tokens.colors.accent} theme={theme} />
                  <View style={styles.desktopMatchList}>
                    <ChampionBox name={champion} />
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </ScrollView>
    );
  }

  // ── Path B: auto-generated bracket per category ─────────────────────────────

  if (isMobile) {
    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.mobileContainer}>
          {categoryGroups.map((group) => (
            <View key={group.label}>
              {/* Category heading */}
              <RoundHeader label={group.label} color={theme.colors.textSecondary} theme={theme} />

              {/* Rounds within this category */}
              {group.rounds.map((round, ri) => (
                <View key={round.label} style={{ marginBottom: tokens.spacing.sm }}>
                  <RoundHeader label={round.label} theme={theme} />
                  <View style={styles.mobileMatchList}>
                    {round.matches.map((match: any, j: number) => (
                      <MatchCard
                        key={match.id ?? j}
                        match={match}
                        getPlayerName={getPlayerName}
                        theme={theme}
                      />
                    ))}
                  </View>
                  {ri < group.rounds.length - 1 && (
                    <View style={styles.mobileConnector}>
                      <Text style={[styles.connectorArrow, { color: theme.colors.textSecondary }]}>↓</Text>
                    </View>
                  )}
                </View>
              ))}

              {group.champion && <ChampionBox name={group.champion} />}
            </View>
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.mobileContainer}>
        {categoryGroups.map((group) => (
          <View key={group.label} style={{ marginBottom: tokens.spacing.xl }}>
            {/* Category heading */}
            <RoundHeader label={group.label} color={theme.colors.textSecondary} theme={theme} />

            {/* Horizontal bracket for this category */}
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View style={styles.desktopBracket}>
                {group.rounds.map((round, ri) => (
                  <View key={round.label} style={styles.desktopRoundWrapper}>
                    <View style={styles.desktopColumn}>
                      <RoundHeader label={round.label} theme={theme} />
                      <View style={styles.desktopMatchList}>
                        {round.matches.map((match: any, j: number) => (
                          <MatchCard
                            key={match.id ?? j}
                            match={match}
                            getPlayerName={getPlayerName}
                            theme={theme}
                          />
                        ))}
                      </View>
                    </View>
                    {ri < group.rounds.length - 1 && (
                      <View style={styles.desktopConnector}>
                        <Text style={[styles.connectorArrow, { color: theme.colors.textSecondary }]}>→</Text>
                      </View>
                    )}
                  </View>
                ))}

                {group.champion && (
                  <View style={styles.desktopRoundWrapper}>
                    <View style={styles.desktopColumn}>
                      <RoundHeader label="Champion" color={tokens.colors.accent} theme={theme} />
                      <View style={styles.desktopMatchList}>
                        <ChampionBox name={group.champion} />
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// ─── Round header pill ────────────────────────────────────────────────────────

function RoundHeader({ label, color, theme }: { label: string; color?: string; theme: any }) {
  const bg = color ?? theme.colors.primary;
  return (
    <View style={[styles.roundHeaderPill, { backgroundColor: bg }]}>
      <Text style={[styles.roundHeaderText, { color: '#FFFFFF' }]}>{label}</Text>
    </View>
  );
}

// ─── Match card ───────────────────────────────────────────────────────────────

const RED_COLOR = tokens.colors.matchScreen.scoreboard.teamA;  // #EF4444
const BLUE_COLOR = tokens.colors.teams.blueTeam;               // #1D4ED8

type MatchCardProps = {
  match: any;
  getPlayerName: (code: any) => string;
  theme: any;
};

function MatchCard({ match, getPlayerName, theme }: MatchCardProps) {
  const isCompleted =
    match.is_completed === true ||
    match.is_completed === 1 ||
    match.is_completed === '1' ||
    Boolean(match.winner);

  const winnerSide = match.winner ? String(match.winner).toUpperCase() : null;

  const redName = match.red_player ? getPlayerName(match.red_player) : 'TBD';
  const blueName = match.blue_player ? getPlayerName(match.blue_player) : 'TBD';

  const redIsWinner = winnerSide === 'RED';
  const blueIsWinner = winnerSide === 'BLUE';

  const hasScore =
    isCompleted &&
    match.red_total !== null &&
    match.red_total !== undefined &&
    match.blue_total !== null &&
    match.blue_total !== undefined;

  const winnerName = redIsWinner ? redName : blueIsWinner ? blueName : null;

  return (
    <View style={[styles.matchCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      {/* Header */}
      <View style={[styles.matchCardHeader, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.matchNoText, { color: theme.colors.textSecondary }]}>
          Match #{match.match_no || '—'}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: isCompleted ? '#DCFCE7' : '#F1F5F9' }]}>
          <Text style={[styles.statusText, { color: isCompleted ? tokens.colors.success : theme.colors.textSecondary }]}>
            {isCompleted ? 'Completed' : 'Upcoming'}
          </Text>
        </View>
      </View>

      {/* Red player */}
      <View style={[
        styles.playerRow,
        redIsWinner && { backgroundColor: '#FFF5F5' },
        !redIsWinner && blueIsWinner && { opacity: 0.55 },
      ]}>
        <View style={[styles.sideIndicator, { backgroundColor: RED_COLOR }]} />
        <Text
          numberOfLines={1}
          style={[
            styles.playerName,
            {
              color: redIsWinner
                ? RED_COLOR
                : blueIsWinner
                  ? theme.colors.textSecondary
                  : theme.colors.textPrimary,
            },
            redIsWinner && { fontWeight: tokens.typography.weights.bold },
          ]}
        >
          {redName}
        </Text>
        {hasScore && (
          <Text style={[styles.scoreText, { color: redIsWinner ? RED_COLOR : theme.colors.textSecondary }]}>
            {match.red_total}
          </Text>
        )}
        {redIsWinner && <Text style={[styles.checkMark, { color: tokens.colors.success }]}>✓</Text>}
      </View>

      {/* VS divider */}
      <View style={[styles.vsDivider, { borderTopColor: theme.colors.border }]}>
        <Text style={[styles.vsText, { color: theme.colors.textSecondary }]}>vs</Text>
      </View>

      {/* Blue player */}
      <View style={[
        styles.playerRow,
        blueIsWinner && { backgroundColor: '#EFF6FF' },
        !blueIsWinner && redIsWinner && { opacity: 0.55 },
      ]}>
        <View style={[styles.sideIndicator, { backgroundColor: BLUE_COLOR }]} />
        <Text
          numberOfLines={1}
          style={[
            styles.playerName,
            {
              color: blueIsWinner
                ? BLUE_COLOR
                : redIsWinner
                  ? theme.colors.textSecondary
                  : theme.colors.textPrimary,
            },
            blueIsWinner && { fontWeight: tokens.typography.weights.bold },
          ]}
        >
          {blueName}
        </Text>
        {hasScore && (
          <Text style={[styles.scoreText, { color: blueIsWinner ? BLUE_COLOR : theme.colors.textSecondary }]}>
            {match.blue_total}
          </Text>
        )}
        {blueIsWinner && <Text style={[styles.checkMark, { color: tokens.colors.success }]}>✓</Text>}
      </View>

      {/* Winner footer */}
      {isCompleted && winnerName && (
        <View style={[styles.winnerFooter, { borderTopColor: theme.colors.border }]}>
          <Text style={[styles.winnerLabel, { color: theme.colors.textSecondary }]}>
            Winner:{' '}
            <Text style={{ color: redIsWinner ? RED_COLOR : BLUE_COLOR, fontWeight: tokens.typography.weights.bold }}>
              {winnerName}
            </Text>
          </Text>
        </View>
      )}

      {/* Court + date meta */}
      <View style={[styles.matchMeta, { borderTopColor: theme.colors.border }]}>
        {match.court_no ? (
          <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
            Court {match.court_no}
          </Text>
        ) : null}
        {match.match_date ? (
          <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
            {match.match_date}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

// ─── Champion box ─────────────────────────────────────────────────────────────

function ChampionBox({ name }: { name: string }) {
  return (
    <View style={[styles.championBox, { backgroundColor: '#F0FDF4', borderColor: tokens.colors.accent }]}>
      <Text style={styles.trophyEmoji}>🏆</Text>
      <Text style={[styles.championName, { color: tokens.colors.success }]}>{name}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CARD_WIDTH = 230;

const styles = StyleSheet.create({
  centeredState: {
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorText: {
    fontSize: tokens.typography.sizes.body,
    textAlign: 'center',
  },

  emptyBox: {
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.lg,
    alignItems: 'center',
  },

  emptyText: {
    fontSize: tokens.typography.sizes.body,
    textAlign: 'center',
  },

  // ── Round header ──────────────────────────────────────────────────────────

  roundHeaderPill: {
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    alignSelf: 'flex-start',
    marginBottom: tokens.spacing.sm,
  },

  roundHeaderText: {
    fontSize: tokens.typography.sizes.small,
    fontWeight: tokens.typography.weights.bold,
    letterSpacing: 0.5,
  },

  // ── Mobile layout ─────────────────────────────────────────────────────────

  mobileContainer: {
    gap: tokens.spacing.md,
    paddingBottom: tokens.spacing.xl,
  },

  mobileMatchList: {
    gap: tokens.spacing.sm,
  },

  mobileConnector: {
    alignItems: 'center',
    paddingVertical: tokens.spacing.xs,
  },

  connectorArrow: {
    fontSize: 20,
    fontWeight: tokens.typography.weights.bold,
  },

  // ── Desktop layout ────────────────────────────────────────────────────────

  desktopBracket: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: tokens.spacing.xl,
    paddingRight: tokens.spacing.xl,
  },

  desktopRoundWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  desktopColumn: {
    width: CARD_WIDTH,
  },

  desktopMatchList: {
    gap: tokens.spacing.sm,
  },

  desktopConnector: {
    width: 40,
    alignItems: 'center',
    paddingTop: 80,
  },

  desktopCategoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
  },

  // ── Match card ────────────────────────────────────────────────────────────

  matchCard: {
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    overflow: 'hidden',
    ...tokens.shadow.light,
  },

  matchCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
    borderBottomWidth: 1,
  },

  matchNoText: {
    fontSize: tokens.typography.sizes.caption,
    fontWeight: tokens.typography.weights.medium,
  },

  statusBadge: {
    borderRadius: tokens.radius.round,
    paddingHorizontal: tokens.spacing.xs,
    paddingVertical: 2,
  },

  statusText: {
    fontSize: tokens.typography.sizes.miniLabel,
    fontWeight: tokens.typography.weights.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // ── Player row ────────────────────────────────────────────────────────────

  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
    gap: tokens.spacing.xs,
  },

  sideIndicator: {
    width: 4,
    height: 18,
    borderRadius: tokens.radius.xs,
  },

  playerName: {
    flex: 1,
    fontSize: tokens.typography.sizes.small,
    fontWeight: tokens.typography.weights.medium,
  },

  scoreText: {
    fontSize: tokens.typography.sizes.small,
    fontWeight: tokens.typography.weights.bold,
    minWidth: 20,
    textAlign: 'right',
  },

  checkMark: {
    fontSize: tokens.typography.sizes.small,
    fontWeight: tokens.typography.weights.heavy,
  },

  // ── VS divider ────────────────────────────────────────────────────────────

  vsDivider: {
    borderTopWidth: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },

  vsText: {
    fontSize: tokens.typography.sizes.miniLabel,
    fontWeight: tokens.typography.weights.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // ── Winner footer ─────────────────────────────────────────────────────────

  winnerFooter: {
    borderTopWidth: 1,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },

  winnerLabel: {
    fontSize: tokens.typography.sizes.miniLabel,
    fontWeight: tokens.typography.weights.medium,
  },

  // ── Match meta (court / date) ─────────────────────────────────────────────

  matchMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },

  metaText: {
    fontSize: tokens.typography.sizes.miniLabel,
  },

  // ── Champion ──────────────────────────────────────────────────────────────

  championBox: {
    borderWidth: 2,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
    alignItems: 'center',
    gap: tokens.spacing.xs,
    width: CARD_WIDTH,
  },

  trophyEmoji: {
    fontSize: 28,
  },

  championName: {
    fontSize: tokens.typography.sizes.body,
    fontWeight: tokens.typography.weights.heavy,
    textAlign: 'center',
  },
});
