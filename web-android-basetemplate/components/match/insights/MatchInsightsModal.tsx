import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Line,
  Polyline,
  Text as SvgText,
} from 'react-native-svg';

import { MatchEvent, Wrestler } from '@/components/match/types/match.types';
import { useTheme } from '@/theme/themeContext';

// ─── Types ────────────────────────────────────────────────────────────────────

type ChartPoint = {
  timeSeconds: number;
  timeLabel: string;
  red: number;
  blue: number;
  event: MatchEvent | null;
};

type TooltipState = {
  point: ChartPoint;
} | null;

export type MatchInsightsProps = {
  visible: boolean;
  onClose: () => void;
  logs: MatchEvent[];
  redScore: number;
  blueScore: number;
  redPlayerName: string;
  bluePlayerName: string;
  timerText: string;
  session: number;
  matchNo?: string;
  courtNo?: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CHART_H = 180;
const PAD = { top: 12, bottom: 28, left: 32, right: 12 } as const;

function timeToSeconds(t: string): number {
  if (!t) return 0;
  const [mm, ss] = t.split(':').map(Number);
  return (mm || 0) * 60 + (ss || 0);
}

function secondsToLabel(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MatchInsightsModal({
  visible,
  onClose,
  logs,
  redScore,
  blueScore,
  redPlayerName,
  bluePlayerName,
  timerText,
  session,
  matchNo,
  courtNo,
}: MatchInsightsProps) {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < 768;
  const modalWidth = Math.min(screenWidth - (isMobile ? 16 : 64), 920);

  // ── Chronological logs (logs are newest-first) ────────────────────────────
  const chronoLogs = useMemo(() => [...logs].reverse(), [logs]);

  // ── Build chart data points ───────────────────────────────────────────────
  const chartPoints = useMemo<ChartPoint[]>(() => {
    // Timer counts DOWN (e.g. 3:00 → 0:00), so the first event has the highest
    // remaining-time value. We use that as the reference to convert to elapsed time:
    //   elapsedSeconds = maxRemainingSeconds - remainingSeconds
    const allRemainings = chronoLogs.map((l) => timeToSeconds(l.time || '0:00'));
    const maxRemainingSeconds =
      allRemainings.length > 0 ? Math.max(...allRemainings) : 0;

    const points: ChartPoint[] = [
      { timeSeconds: 0, timeLabel: '0:00', red: 0, blue: 0, event: null },
    ];
    let red = 0;
    let blue = 0;

    chronoLogs.forEach((log) => {
      if (log.redScore !== undefined && log.blueScore !== undefined) {
        red = log.redScore;
        blue = log.blueScore;
      } else {
        const awardedTo: Wrestler =
          log.type === 'PENALTY'
            ? log.wrestler === 'RED'
              ? 'BLUE'
              : 'RED'
            : log.wrestler;
        if (awardedTo === 'RED') red += log.points;
        else blue += log.points;
      }

      const remainingSeconds = timeToSeconds(log.time || '0:00');
      const elapsedSeconds = maxRemainingSeconds - remainingSeconds;
      const elapsedLabel = secondsToLabel(elapsedSeconds);

      points.push({
        timeSeconds: elapsedSeconds,
        timeLabel: elapsedLabel,
        red,
        blue,
        event: log,
      });
    });

    // Sort ascending by elapsed time so X-axis always increases left → right
    points.sort((a, b) => a.timeSeconds - b.timeSeconds);

    console.log(
      '[MatchInsights] chart data (elapsed):',
      points.map((p) => ({
        elapsed: p.timeLabel,
        red: p.red,
        blue: p.blue,
        event: p.event?.move || 'start',
      }))
    );

    return points;
  }, [chronoLogs]);

  // ── Summary statistics ────────────────────────────────────────────────────
  const stats = useMemo(() => {
    let red = 0;
    let blue = 0;
    let leader: string = 'TIE';
    let leadChanges = 0;
    let streak = 0;
    let maxStreak = 0;
    let lastWrestler: string | null = null;
    const penalties = logs.filter((l) => l.type === 'PENALTY').length;

    chronoLogs.forEach((log) => {
      if (log.redScore !== undefined && log.blueScore !== undefined) {
        red = log.redScore;
        blue = log.blueScore;
      }

      const newLeader =
        red > blue ? 'RED' : blue > red ? 'BLUE' : 'TIE';
      if (newLeader !== 'TIE' && newLeader !== leader) {
        leadChanges++;
        leader = newLeader;
      }

      if (log.points > 0) {
        const awardedTo: Wrestler =
          log.type === 'PENALTY'
            ? log.wrestler === 'RED'
              ? 'BLUE'
              : 'RED'
            : log.wrestler;
        if (awardedTo === lastWrestler) {
          streak++;
        } else {
          streak = 1;
          lastWrestler = awardedTo;
        }
        if (streak > maxStreak) maxStreak = streak;
      }
    });

    return {
      totalActions: logs.length,
      penalties,
      leadChanges,
      maxStreak,
    };
  }, [logs, chronoLogs]);

  // ── Chart layout state ────────────────────────────────────────────────────
  const [chartContainerWidth, setChartContainerWidth] = useState(300);
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  const plotW = chartContainerWidth - PAD.left - PAD.right;
  const plotH = CHART_H - PAD.top - PAD.bottom;
  const maxTimeRaw = Math.max(...chartPoints.map((p) => p.timeSeconds), 1);
  // round up to nearest 30s for a cleaner grid
  const maxTime = Math.ceil(maxTimeRaw / 30) * 30 || 60;
  const maxScore = Math.max(...chartPoints.map((p) => Math.max(p.red, p.blue)), 4);

  const xScale = (t: number) => PAD.left + (t / maxTime) * plotW;
  const yScale = (s: number) =>
    PAD.top + plotH - (s / maxScore) * plotH;

  const redPolyline = chartPoints
    .map((p) => `${xScale(p.timeSeconds)},${yScale(p.red)}`)
    .join(' ');
  const bluePolyline = chartPoints
    .map((p) => `${xScale(p.timeSeconds)},${yScale(p.blue)}`)
    .join(' ');

  const gridY = [0, Math.round(maxScore / 2), maxScore];
  const gridX = [0, Math.round(maxTime / 2), maxTime];

  // ── Current leader ────────────────────────────────────────────────────────
  const leader =
    redScore > blueScore ? 'RED' : blueScore > redScore ? 'BLUE' : 'TIE';
  const leaderColor =
    leader === 'RED'
      ? theme.colors.error
      : leader === 'BLUE'
      ? theme.colors.primary
      : theme.colors.textSecondary;

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: `${theme.colors.textPrimary}88`,
          justifyContent: 'center',
          alignItems: 'center',
          padding: isMobile ? theme.spacing.xs : theme.spacing.lg,
        }}
      >
        <View
          style={{
            width: modalWidth,
            maxHeight: isMobile ? '95%' : '90%',
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.lg,
            overflow: 'hidden',
            ...theme.shadow.medium,
          }}
        >
          {/* ── Modal header ─────────────────────────────────────────────── */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.md,
              backgroundColor: theme.colors.background,
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.border,
            }}
          >
            <View>
              <Text
                style={{
                  fontSize: theme.typography.sizes.h2,
                  fontWeight: '900',
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontFamily,
                }}
              >
                Match Insights
              </Text>
              {(matchNo || courtNo) && (
                <Text
                  style={{
                    fontSize: theme.typography.sizes.caption,
                    color: theme.colors.textSecondary,
                    fontFamily: theme.typography.fontFamily,
                    marginTop: 2,
                  }}
                >
                  {[matchNo && `Match #${matchNo}`, courtNo && `Court ${courtNo}`]
                    .filter(Boolean)
                    .join('  ·  ')}
                </Text>
              )}
            </View>

            <Pressable
              onPress={onClose}
              style={{
                padding: theme.spacing.sm,
                borderRadius: theme.radius.md,
                borderWidth: 1,
                borderColor: theme.colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: theme.typography.sizes.h3,
                  color: theme.colors.textPrimary,
                  lineHeight: theme.typography.sizes.h3 + 2,
                }}
              >
                ×
              </Text>
            </Pressable>
          </View>

          {/* ── Scrollable body ──────────────────────────────────────────── */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              gap: theme.spacing.md,
              padding: theme.spacing.md,
            }}
          >
            {/* ── SECTION 1: Match Summary ──────────────────────────────── */}
            <InsightSection title="Match Summary" theme={theme}>
              <View
                style={{
                  flexDirection: isMobile ? 'column' : 'row',
                  gap: theme.spacing.md,
                }}
              >
                <PlayerCard
                  name={redPlayerName}
                  corner="RED"
                  score={redScore}
                  isLeader={leader === 'RED'}
                  color={theme.colors.error}
                  theme={theme}
                />

                {/* Centre info */}
                <View
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: theme.spacing.sm,
                    ...(isMobile
                      ? { flexDirection: 'row', justifyContent: 'center' }
                      : {}),
                  }}
                >
                  <Text
                    style={{
                      fontSize: theme.typography.sizes.h2,
                      fontWeight: '900',
                      color: theme.colors.textSecondary,
                      fontFamily: theme.typography.fontFamily,
                    }}
                  >
                    VS
                  </Text>
                  <InfoPill label="Session" value={String(session)} theme={theme} />
                  <InfoPill label="Time" value={timerText} theme={theme} />
                  <InfoPill
                    label="Leader"
                    value={leader}
                    valueColor={leaderColor}
                    theme={theme}
                  />
                </View>

                <PlayerCard
                  name={bluePlayerName}
                  corner="BLUE"
                  score={blueScore}
                  isLeader={leader === 'BLUE'}
                  color={theme.colors.primary}
                  theme={theme}
                />
              </View>
            </InsightSection>

            {/* ── SECTION 2: Score Flow Chart ───────────────────────────── */}
            <InsightSection title="Score Flow" theme={theme}>
              {logs.length === 0 ? (
                <EmptyState message="No scoring events yet." theme={theme} />
              ) : (
                <View>
                  {/* SVG Chart */}
                  <View
                    onLayout={(e) =>
                      setChartContainerWidth(e.nativeEvent.layout.width)
                    }
                    style={{ width: '100%' }}
                  >
                    <Svg width={chartContainerWidth} height={CHART_H}>
                      {/* Horizontal grid lines */}
                      {gridY.map((y) => (
                        <Line
                          key={`gy-${y}`}
                          x1={PAD.left}
                          y1={yScale(y)}
                          x2={PAD.left + plotW}
                          y2={yScale(y)}
                          stroke={theme.colors.border}
                          strokeWidth={0.5}
                          strokeDasharray="4,4"
                        />
                      ))}

                      {/* Y-axis labels */}
                      {gridY.map((y) => (
                        <SvgText
                          key={`yl-${y}`}
                          x={PAD.left - 4}
                          y={yScale(y) + 4}
                          textAnchor="end"
                          fontSize={8}
                          fill={theme.colors.textSecondary}
                        >
                          {y}
                        </SvgText>
                      ))}

                      {/* X-axis labels */}
                      {gridX.map((t) => (
                        <SvgText
                          key={`xl-${t}`}
                          x={xScale(t)}
                          y={CHART_H - 6}
                          textAnchor="middle"
                          fontSize={8}
                          fill={theme.colors.textSecondary}
                        >
                          {secondsToLabel(t)}
                        </SvgText>
                      ))}

                      {/* Axes */}
                      <Line
                        x1={PAD.left}
                        y1={PAD.top}
                        x2={PAD.left}
                        y2={PAD.top + plotH}
                        stroke={theme.colors.border}
                        strokeWidth={1}
                      />
                      <Line
                        x1={PAD.left}
                        y1={PAD.top + plotH}
                        x2={PAD.left + plotW}
                        y2={PAD.top + plotH}
                        stroke={theme.colors.border}
                        strokeWidth={1}
                      />

                      {/* Blue line (draw first so red is on top) */}
                      <Polyline
                        points={bluePolyline}
                        fill="none"
                        stroke={theme.colors.primary}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Red line */}
                      <Polyline
                        points={redPolyline}
                        fill="none"
                        stroke={theme.colors.error}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Event marker dots */}
                      {chartPoints.map((p, i) => {
                        if (i === 0) return null;
                        const isSelected = tooltip?.point === p;
                        return (
                          <React.Fragment key={`dots-${i}`}>
                            <Circle
                              cx={xScale(p.timeSeconds)}
                              cy={yScale(p.red)}
                              r={isSelected ? 6 : 4}
                              fill={theme.colors.error}
                              stroke={theme.colors.surface}
                              strokeWidth={1.5}
                              onPress={() =>
                                setTooltip((prev) =>
                                  prev?.point === p ? null : { point: p }
                                )
                              }
                            />
                            <Circle
                              cx={xScale(p.timeSeconds)}
                              cy={yScale(p.blue)}
                              r={isSelected ? 6 : 4}
                              fill={theme.colors.primary}
                              stroke={theme.colors.surface}
                              strokeWidth={1.5}
                              onPress={() =>
                                setTooltip((prev) =>
                                  prev?.point === p ? null : { point: p }
                                )
                              }
                            />
                          </React.Fragment>
                        );
                      })}
                    </Svg>
                  </View>

                  {/* Tooltip (below chart) */}
                  {tooltip?.point.event && (
                    <EventTooltip point={tooltip.point} onClose={() => setTooltip(null)} theme={theme} />
                  )}

                  {/* Legend */}
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: theme.spacing.lg,
                      justifyContent: 'center',
                      marginTop: theme.spacing.sm,
                    }}
                  >
                    <LegendDot color={theme.colors.error} label="RED" theme={theme} />
                    <LegendDot color={theme.colors.primary} label="BLUE" theme={theme} />
                  </View>

                  <Text
                    style={{
                      textAlign: 'center',
                      fontSize: theme.typography.sizes.miniLabel,
                      color: theme.colors.textSecondary,
                      fontFamily: theme.typography.fontFamily,
                      marginTop: theme.spacing.xs,
                    }}
                  >
                    Tap a dot to see event details
                  </Text>
                </View>
              )}
            </InsightSection>

            {/* ── SECTION 3: Match Stats Grid ────────────────────────────── */}
            <InsightSection title="Match Stats" theme={theme}>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: theme.spacing.sm,
                }}
              >
                <StatChip label="Red Points" value={String(redScore)} accentColor={theme.colors.error} theme={theme} />
                <StatChip label="Blue Points" value={String(blueScore)} accentColor={theme.colors.primary} theme={theme} />
                <StatChip label="Total Actions" value={String(stats.totalActions)} theme={theme} />
                <StatChip label="Lead Changes" value={String(stats.leadChanges)} theme={theme} />
                <StatChip label="Penalties" value={String(stats.penalties)} accentColor={theme.colors.error} theme={theme} />
                <StatChip label="Best Streak" value={String(stats.maxStreak)} theme={theme} />
                <StatChip label="Session" value={String(session)} theme={theme} />
                <StatChip label="Duration" value={timerText} theme={theme} />
              </View>
            </InsightSection>

            {/* ── SECTION 4: Event Timeline ─────────────────────────────── */}
            <InsightSection title="Event Timeline" theme={theme}>
              {chronoLogs.length === 0 ? (
                <EmptyState message="No events recorded yet." theme={theme} />
              ) : (
                <View>
                  {/* Table header */}
                  <View
                    style={{
                      flexDirection: 'row',
                      paddingBottom: theme.spacing.xs,
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    }}
                  >
                    {(['Time', 'Corner', 'Action', 'Pts', 'Score'] as const).map(
                      (h, i) => (
                        <Text
                          key={h}
                          style={{
                            flex: i === 2 ? 2 : 1,
                            fontSize: theme.typography.sizes.miniLabel,
                            fontWeight: '700',
                            color: theme.colors.textSecondary,
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {h}
                        </Text>
                      )
                    )}
                  </View>

                  {/* Rows */}
                  {chronoLogs.map((log, i) => {
                    const awardedTo: Wrestler =
                      log.type === 'PENALTY'
                        ? log.wrestler === 'RED'
                          ? 'BLUE'
                          : 'RED'
                        : log.wrestler;
                    const cornerColor =
                      awardedTo === 'RED'
                        ? theme.colors.error
                        : theme.colors.primary;

                    return (
                      <View
                        key={log.id}
                        style={{
                          flexDirection: 'row',
                          paddingVertical: theme.spacing.xs,
                          borderBottomWidth: 1,
                          borderBottomColor: theme.colors.border,
                          alignItems: 'center',
                          backgroundColor:
                            i % 2 === 0
                              ? 'transparent'
                              : theme.colors.background,
                        }}
                      >
                        <Text
                          style={{
                            flex: 1,
                            fontSize: theme.typography.sizes.caption,
                            color: theme.colors.textSecondary,
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {log.time}
                        </Text>

                        <Text
                          style={{
                            flex: 1,
                            fontSize: theme.typography.sizes.caption,
                            fontWeight: '700',
                            color: cornerColor,
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {awardedTo}
                        </Text>

                        <Text
                          numberOfLines={1}
                          style={{
                            flex: 2,
                            fontSize: theme.typography.sizes.caption,
                            color: theme.colors.textPrimary,
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {log.move || log.type}
                        </Text>

                        <Text
                          style={{
                            flex: 1,
                            fontSize: theme.typography.sizes.caption,
                            fontWeight: '700',
                            color: cornerColor,
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {log.points > 0
                            ? `+${log.points}`
                            : log.type === 'PENALTY'
                            ? 'P'
                            : '—'}
                        </Text>

                        <Text
                          style={{
                            flex: 1,
                            fontSize: theme.typography.sizes.caption,
                            color: theme.colors.textSecondary,
                            fontFamily: theme.typography.fontFamily,
                          }}
                        >
                          {log.redScore ?? '?'}-{log.blueScore ?? '?'}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </InsightSection>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function InsightSection({
  title,
  children,
  theme,
}: {
  title: string;
  children: React.ReactNode;
  theme: any;
}) {
  return (
    <View
      style={{
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: 'hidden',
        ...theme.shadow.light,
      }}
    >
      {/* Section title bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.xs,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          backgroundColor: theme.colors.background,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        }}
      >
        <View
          style={{
            width: 3,
            height: 14,
            borderRadius: 2,
            backgroundColor: theme.colors.primary,
          }}
        />
        <Text
          style={{
            fontSize: theme.typography.sizes.small,
            fontWeight: '700',
            color: theme.colors.textPrimary,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            fontFamily: theme.typography.fontFamily,
          }}
        >
          {title}
        </Text>
      </View>

      {/* Section body */}
      <View
        style={{
          padding: theme.spacing.md,
          backgroundColor: theme.colors.surface,
        }}
      >
        {children}
      </View>
    </View>
  );
}

function PlayerCard({
  name,
  corner,
  score,
  isLeader,
  color,
  theme,
}: {
  name: string;
  corner: string;
  score: number;
  isLeader: boolean;
  color: string;
  theme: any;
}) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        padding: theme.spacing.md,
        borderRadius: theme.radius.md,
        backgroundColor: `${color}0D`,
        borderWidth: 1,
        borderColor: isLeader ? color : theme.colors.border,
        borderTopWidth: 3,
        borderTopColor: color,
        gap: theme.spacing.xs,
      }}
    >
      <Text
        style={{
          fontSize: theme.typography.sizes.miniLabel,
          fontWeight: '700',
          color,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {corner}
        {isLeader ? '  ★' : ''}
      </Text>

      <Text
        numberOfLines={1}
        style={{
          fontSize: theme.typography.sizes.h3,
          fontWeight: '900',
          color: theme.colors.textPrimary,
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {name}
      </Text>

      <Text
        style={{
          fontSize: 36,
          fontWeight: '900',
          color,
          fontFamily: theme.typography.fontFamily,
          lineHeight: 42,
        }}
      >
        {score}
      </Text>

      {isLeader && (
        <View
          style={{
            paddingHorizontal: theme.spacing.sm,
            paddingVertical: 2,
            borderRadius: theme.radius.round,
            backgroundColor: color,
          }}
        >
          <Text
            style={{
              fontSize: theme.typography.sizes.miniLabel,
              fontWeight: '700',
              color: '#FFFFFF',
              fontFamily: theme.typography.fontFamily,
            }}
          >
            Leading
          </Text>
        </View>
      )}
    </View>
  );
}

function InfoPill({
  label,
  value,
  valueColor,
  theme,
}: {
  label: string;
  value: string;
  valueColor?: string;
  theme: any;
}) {
  return (
    <View
      style={{
        alignItems: 'center',
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.background,
        minWidth: 60,
      }}
    >
      <Text
        style={{
          fontSize: theme.typography.sizes.miniLabel,
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontSize: theme.typography.sizes.small,
          fontWeight: '700',
          color: valueColor || theme.colors.textPrimary,
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

function StatChip({
  label,
  value,
  accentColor,
  theme,
}: {
  label: string;
  value: string;
  accentColor?: string;
  theme: any;
}) {
  return (
    <View
      style={{
        flex: 1,
        minWidth: 80,
        alignItems: 'center',
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderTopWidth: 3,
        borderTopColor: accentColor || theme.colors.primary,
        backgroundColor: accentColor
          ? `${accentColor}08`
          : theme.colors.background,
      }}
    >
      <Text
        style={{
          fontSize: theme.typography.sizes.h2,
          fontWeight: '900',
          color: accentColor || theme.colors.textPrimary,
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontSize: theme.typography.sizes.miniLabel,
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.fontFamily,
          textAlign: 'center',
          marginTop: 2,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function LegendDot({
  color,
  label,
  theme,
}: {
  color: string;
  label: string;
  theme: any;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.xs,
      }}
    >
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: color,
        }}
      />
      <Text
        style={{
          fontSize: theme.typography.sizes.caption,
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function EventTooltip({
  point,
  onClose,
  theme,
}: {
  point: ChartPoint;
  onClose: () => void;
  theme: any;
}) {
  if (!point.event) return null;

  const log = point.event;
  const awardedTo: Wrestler =
    log.type === 'PENALTY'
      ? log.wrestler === 'RED'
        ? 'BLUE'
        : 'RED'
      : log.wrestler;
  const cornerColor =
    awardedTo === 'RED' ? theme.colors.error : theme.colors.primary;

  return (
    <View
      style={{
        marginTop: theme.spacing.xs,
        padding: theme.spacing.sm,
        borderRadius: theme.radius.md,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderLeftWidth: 3,
        borderLeftColor: cornerColor,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: theme.spacing.sm,
      }}
    >
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: theme.typography.sizes.caption,
            fontWeight: '700',
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.fontFamily,
          }}
        >
          {point.timeLabel}
        </Text>

        <Text
          style={{
            fontSize: theme.typography.sizes.small,
            fontWeight: '700',
            color: theme.colors.textPrimary,
            fontFamily: theme.typography.fontFamily,
          }}
        >
          {log.move || log.type}
          {'  '}
          {log.points > 0 && (
            <Text style={{ color: cornerColor }}>
              +{log.points} {awardedTo}
            </Text>
          )}
        </Text>

        <Text
          style={{
            fontSize: theme.typography.sizes.miniLabel,
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.fontFamily,
          }}
        >
          Score: RED {point.red} — BLUE {point.blue}
        </Text>

        {log.remarks ? (
          <Text
            style={{
              fontSize: theme.typography.sizes.miniLabel,
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.fontFamily,
              fontStyle: 'italic',
            }}
          >
            {log.remarks}
          </Text>
        ) : null}
      </View>

      <Pressable onPress={onClose}>
        <Text
          style={{
            fontSize: theme.typography.sizes.h3,
            color: theme.colors.textSecondary,
            lineHeight: theme.typography.sizes.h3 + 2,
          }}
        >
          ×
        </Text>
      </Pressable>
    </View>
  );
}

function EmptyState({ message, theme }: { message: string; theme: any }) {
  return (
    <View
      style={{ padding: theme.spacing.lg, alignItems: 'center' }}
    >
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: theme.typography.sizes.small,
          fontFamily: theme.typography.fontFamily,
        }}
      >
        {message}
      </Text>
    </View>
  );
}
