import { useTheme } from '@/theme/themeContext';
import { tokens } from '@/theme/token';
import { downloadScoreSheetPDF } from '@/utils/pdfGenerator'; // <-- Import generator
import { FileText, Pencil, Trash2 } from 'lucide-react-native'; // <-- Added PDF icon
import React, { useState } from 'react';
import { Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const ACTION_WIDTH = 190; // Expanded to easily room action nodes side by side
const TABLE_MAX_HEIGHT = 420;
const TABLE_MIN_WIDTH = 1350;
const ROW_HEIGHT = 58;
const HEADER_HEIGHT = 54;

const columns = {
  date: 120,
  time: 100,
  gender: 110,
  duration: 120,
  team: 180,
  official: 180,
};

export default function MatchesTable({ matches, officials = [], players = [], onEdit, onDelete, onStartMatch }: any) {
  const theme = useTheme();
  const isWeb = Platform.OS === 'web';
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  const getPlayerName = (playerCode: any) => {
    const player = players.find((item: any) => String(item.player_code) === String(playerCode));
    return player?.name || playerCode || '—';
  };

  const getOfficialName = (officialId: any) => {
    const official = officials.find((item: any) => String(item.id) === String(officialId));
    if (!official) return '—';
    return `${official.first_name || ''} ${official.last_name || ''}`.trim() || '—';
  };

  const getMatchDuration = (ageCategory: any) => {
    return String(ageCategory).toUpperCase() === 'OPEN' ? '3 Min' : '2 Min';
  };

  // Helper inside row map handling historical matches translation to PDF formats
  const handlePrintHistoricalPDF = (m: any) => {
    const scoreJson = m.score_json ? (typeof m.score_json === 'string' ? JSON.parse(m.score_json) : m.score_json) : null;
    
    const pdfData = {
      matchNumber: m.match_no || '—',
      sportWeightRound: `KUSHTI / ${m.gender || 'MEN'} / ${m.age_category || 'OPEN'}`,
      referee: getOfficialName(m.referee_1_id),
      judge: getOfficialName(m.referee_2_id),
      matChairman: 'Mat Chairman',
      redName: getPlayerName(m.red_player),
      redCountry: 'IND',
      redNo: '1',
      blueName: getPlayerName(m.blue_player),
      blueCountry: 'IND',
      blueNo: '2',
      redPeriod1: scoreJson?.sessions?.[0]?.redScore ?? 0,
      redPeriod2: scoreJson?.sessions?.[1]?.redScore ?? 0,
      bluePeriod1: scoreJson?.sessions?.[0]?.blueScore ?? 0,
      bluePeriod2: scoreJson?.sessions?.[1]?.blueScore ?? 0,
      redTotal: m.red_total || scoreJson?.players?.red?.total || 0,
      blueTotal: m.blue_total || scoreJson?.players?.blue?.total || 0,
      redClassificationPoints: scoreJson?.players?.red?.classification_points ?? 0,
      blueClassificationPoints: scoreJson?.players?.blue?.classification_points ?? 0,
      winner: m.winner || scoreJson?.result?.winner || '',
      finishTime: scoreJson?.result?.finish_time || '—',
      resultType: m.classification_code || scoreJson?.result?.classification_code || 'PP',
    };

    downloadScoreSheetPDF(pdfData, scoreJson?.logs || []);
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.card(theme), { maxHeight: TABLE_MAX_HEIGHT + HEADER_HEIGHT }]}>
        <ScrollView showsVerticalScrollIndicator style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }}>
          <View style={{ flexDirection: 'row', width: '100%' }}>
            
            <ScrollView horizontal showsHorizontalScrollIndicator style={{ flex: 1 }}>
              <View style={{ width: TABLE_MIN_WIDTH, flexDirection: 'column' }}>
                <View style={styles.headerRow(theme)}>
                  <Text style={[styles.headerText(theme), { width: columns.date }]}>Date</Text>
                  <Text style={[styles.headerText(theme), { width: columns.time }]}>Time</Text>
                  <Text style={[styles.headerText(theme), { width: columns.gender }]}>Gender</Text>
                  <Text style={[styles.headerText(theme), { width: columns.duration }]}>Duration</Text>
                  <Text style={[styles.headerText(theme), { width: columns.team }]}>Player A</Text>
                  <Text style={[styles.headerText(theme), { width: columns.team }]}>Player B</Text>
                  <Text style={[styles.headerText(theme), { width: columns.official }]}>Digital Scorer</Text>
                  <Text style={[styles.headerText(theme), { width: columns.official }]}>Referee 1</Text>
                  <Text style={[styles.headerText(theme), { width: columns.official }]}>Referee 2</Text>
                </View>

                {matches?.length > 0 ? (
                  matches.map((m: any, index: number) => {
                    const isHovered = hoveredRow === m.id;
                    return (
                      <View
                        key={m.id}
                        // @ts-ignore
                        onMouseEnter={() => setHoveredRow(m.id)}
                        // @ts-ignore
                        onMouseLeave={() => setHoveredRow(null)}
                        style={styles.bodyRow(theme, isHovered, index, matches.length)}
                      >
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.date }]}>{m.match_date || '—'}</Text>
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.time }]}>{m.match_time || '—'}</Text>
                        <View style={{ width: columns.gender }}><View style={styles.genderBadge(theme)}><Text style={styles.badgeText(theme)}>{m.gender || '—'}</Text></View></View>
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.duration }]}>{getMatchDuration(m.age_category)}</Text>
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.team, fontWeight: '700' }]}>{getPlayerName(m.red_player)}</Text>
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.team, fontWeight: '700' }]}>{getPlayerName(m.blue_player)}</Text>
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.official }]}>{m.digital_scorer_id ? getOfficialName(m.digital_scorer_id) : '—'}</Text>
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.official }]}>{m.referee_1_id ? getOfficialName(m.referee_1_id) : '—'}</Text>
                        <Text numberOfLines={1} style={[styles.cellText(theme), { width: columns.official }]}>{m.referee_2_id ? getOfficialName(m.referee_2_id) : '—'}</Text>
                      </View>
                    );
                  })
                ) : (
                  <View style={styles.emptyWrapper}><Text style={styles.emptyText(theme)}>No matches found</Text></View>
                )}
              </View>
            </ScrollView>

            <View style={styles.fixedActionColumn(theme, isWeb)}>
              <View style={styles.actionHeader(theme)}><Text style={styles.headerText(theme)}>Actions</Text></View>
              {matches?.length > 0 &&
                matches.map((m: any, index: number) => {
                  const isHovered = hoveredRow === m.id;
                  const isCompleted = m.is_completed === true || m.is_completed === 1 || m.is_completed === '1' || Boolean(m.winner);

                  return (
                    <View
                      key={`action-${m.id}`}
                      // @ts-ignore
                      onMouseEnter={() => setHoveredRow(m.id)}
                      // @ts-ignore
                      onMouseLeave={() => setHoveredRow(null)}
                      style={styles.actionBodyRow(theme, isHovered, index, matches.length)}
                    >
                      <View style={styles.actionGroup}>
                        {onStartMatch && (
                          <TouchableOpacity
                            onPress={() => onStartMatch(m, isCompleted)}
                            style={[styles.scoreButton(theme), isCompleted && { backgroundColor: theme.colors.success }]}
                          >
                            <Text style={styles.scoreButtonText(theme)}>{isCompleted ? 'View' : 'Play'}</Text>
                          </TouchableOpacity>
                        )}

                        {/* NEW ADDITION: Print PDF directly from table list item */}
                        {isCompleted && (
                          <TouchableOpacity onPress={() => handlePrintHistoricalPDF(m)}>
                            <FileText size={18} color="#EF4444" strokeWidth={2.3} />
                          </TouchableOpacity>
                        )}

                        {onEdit && (
                          <TouchableOpacity onPress={() => onEdit(m)}>
                            <Pencil size={16} color={theme.colors.primary} strokeWidth={2.3} />
                          </TouchableOpacity>
                        )}

                        {onDelete && (
                          <TouchableOpacity onPress={() => onDelete(m.id)}>
                            <Trash2 size={16} color={theme.colors.error} strokeWidth={2.3} />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  );
                })}
            </View>

          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = {
  wrapper: { width: '100%' as const, alignSelf: 'center' as const },
  card: (theme: any) => ({ width: '100%' as const, backgroundColor: theme.colors.surface, borderRadius: tokens.radius.lg, overflow: 'hidden' as const, borderWidth: tokens.layout.dividerHeight, borderColor: theme.colors.border, ...tokens.shadow.light }),
  headerRow: (theme: any) => ({ height: HEADER_HEIGHT, flexDirection: 'row' as const, alignItems: 'center' as const, paddingHorizontal: tokens.spacing.lg, backgroundColor: theme.colors.secondary, borderBottomWidth: tokens.layout.dividerHeight, borderBottomColor: theme.colors.border }),
  bodyRow: (theme: any, isHovered: boolean, index: number, total: number) => ({ height: ROW_HEIGHT, flexDirection: 'row' as const, alignItems: 'center' as const, paddingHorizontal: tokens.spacing.lg, borderBottomWidth: index !== total - 1 ? tokens.layout.dividerHeight : 0, borderBottomColor: theme.colors.border, backgroundColor: isHovered ? theme.colors.background : theme.colors.surface }),
  fixedActionColumn: (theme: any, isWeb: boolean) => ({ width: ACTION_WIDTH, backgroundColor: theme.colors.surface, borderLeftWidth: tokens.layout.dividerHeight, borderLeftColor: theme.colors.border, flexDirection: 'column' as const, ...Platform.select({ web: { boxShadow: '-2px 0px 8px rgba(0,0,0,0.04)' }, default: {} }) }),
  actionHeader: (theme: any) => ({ height: HEADER_HEIGHT, width: ACTION_WIDTH, justifyContent: 'center' as const, paddingHorizontal: tokens.spacing.lg, backgroundColor: theme.colors.secondary, borderBottomWidth: tokens.layout.dividerHeight, borderBottomColor: theme.colors.border }),
  actionBodyRow: (theme: any, isHovered: boolean, index: number, total: number) => ({ height: ROW_HEIGHT, width: ACTION_WIDTH, justifyContent: 'center' as const, paddingHorizontal: tokens.spacing.lg, borderBottomWidth: index !== total - 1 ? tokens.layout.dividerHeight : 0, borderBottomColor: theme.colors.border, backgroundColor: isHovered ? theme.colors.background : theme.colors.surface }),
  genderBadge: (theme: any) => ({ alignSelf: 'flex-start' as const, paddingHorizontal: tokens.spacing.sm, paddingVertical: tokens.spacing.xs, borderRadius: tokens.radius.round, backgroundWrestler: theme.colors.secondary, backgroundColor: theme.colors.secondary }),
  badgeText: (theme: any) => ({ fontSize: 12, fontWeight: '500' as const, color: theme.colors.primary }),
  actionGroup: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: tokens.spacing.md },
  scoreButton: (theme: any) => ({ backgroundColor: theme.colors.primary, paddingHorizontal: tokens.spacing.sm, paddingVertical: tokens.spacing.xs, borderRadius: tokens.radius.sm }),
  scoreButtonText: (theme: any) => ({ color: theme.colors.textLight, fontSize: 12, fontWeight: '700' as const }),
  emptyWrapper: { height: ROW_HEIGHT, alignItems: 'center' as const, justifyContent: 'center' as const },
  emptyText: (theme: any) => ({ fontSize: 13, color: theme.colors.textSecondary }),
  headerText: (theme: any) => ({ fontSize: 12, fontWeight: '700' as const, textTransform: 'uppercase' as const, letterSpacing: 1.2, color: theme.colors.textSecondary }),
  cellText: (theme: any) => ({ fontSize: 14, color: theme.colors.textPrimary, fontWeight: '500' as const }),
};