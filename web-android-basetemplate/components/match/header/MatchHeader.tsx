// components/match/header/MatchHeader.tsx
import React, { useState } from 'react';
import { Pressable, Text, TextStyle, View } from 'react-native';

import { MatchEvent, Wrestler } from '@/components/match';
import Button from '@/components/ui/Button';
import { useTheme } from '@/theme/themeContext';

import MatchDetailsBottomSheet from '../details/MatchDetailsBottomSheet';
import MatchStatsView from '../details/MatchStatsView';
import PenaltyTrackerView from '../details/PenaltyTrackerView';
// import MatchInsightsModal from '../insights/MatchInsightsModal';
import HeaderIconButton from './HeaderIconButton';

type Props = {
  selectedWrestler: Wrestler | null;
  onSelectWrestler: (wrestler: Wrestler) => void;
  redScore: number;
  blueScore: number;
  logs: MatchEvent[];
  session: number;
  redPlayerName?: string;
  bluePlayerName?: string;
  matchNo?: string;
  courtNo?: string;
  onEndMatch: () => void;
  onUndo: () => void;
  onResetMatch: () => void;
  onEndSession: () => void;
  undoDisabled: boolean;
  timerText: string;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onBackToMatches: () => void;
};

export default function MatchHeader({
  selectedWrestler,
  onSelectWrestler,
  redScore,
  blueScore,
  logs,
  session,
  redPlayerName = 'Red Player',
  bluePlayerName = 'Blue Player',
  matchNo,
  courtNo,
  onEndMatch,
  onUndo,
  onEndSession,
  onResetMatch,
  undoDisabled,
  timerText,
  isTimerRunning,
  onToggleTimer,
  onBackToMatches,
}: Props) {
  const theme = useTheme();
  const [statsOpen, setStatsOpen] = useState(false);
  const [penaltyOpen, setPenaltyOpen] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(false);

  const layout = theme.layout.header;
  const colors = theme.colors.matchScreen.scoreboard;
  const weights = theme.typography.weights;
  const sizes = theme.typography.sizes;

  const labelStyle: TextStyle = {
    color: theme.colors.textSecondary,
    fontSize: sizes.miniLabel,
    fontWeight: weights.heavy,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    fontFamily: theme.typography.fontFamily,
  };

  const teamNameStyle: TextStyle = {
    fontSize: sizes.small,
    fontWeight: weights.heavy,
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily,
  };

  const teamSubStyle: TextStyle = {
    fontSize: sizes.miniLabel,
    fontWeight: weights.bold,
    marginTop: 1,
    letterSpacing: 0.5,
    fontFamily: theme.typography.fontFamily,
  };

  const hudScoreStyle: TextStyle = {
    fontSize: sizes.scoreHUD,
    fontWeight: weights.heavy,
    fontFamily: theme.typography.fontFamily,
  };

  const timerTextStyle: TextStyle = {
    color: theme.colors.textPrimary,
    fontWeight: weights.bold,
    fontSize: layout.hudTimeFontSize,
    fontFamily: theme.typography.fontFamily,
  };

  const sessionLabelStyle: TextStyle = {
    color: theme.colors.textSecondary,
    fontSize: sizes.miniLabel,
    fontWeight: weights.bold,
    fontFamily: theme.typography.fontFamily,
    marginTop: 1,
    letterSpacing: 0.5,
  };

  // only 2 sessions
  const SESSIONS = [1, 2];

  const getSessionScore = (wrestler: Wrestler, s: number) => {
    return logs
      .filter((log) => log.session === s)
      .reduce((sum, log) => {
        const isPenaltyAwardedToWrestler =
          log.type === 'PENALTY' && log.wrestler !== wrestler;
        const isWrestlerScore =
          log.type !== 'PENALTY' && log.wrestler === wrestler;

        return isPenaltyAwardedToWrestler || isWrestlerScore
          ? sum + (log.points ?? 0)
          : sum;
      }, 0);
  };

  const getTotalScore = (wrestler: Wrestler) =>
    SESSIONS.reduce((sum, s) => sum + getSessionScore(wrestler, s), 0);

  return (
    <>
      <View style={{
        flexDirection: 'row',
        height: layout.height,
        width: '100%',
        backgroundColor: theme.colors.matchScreen.headerColor,
        alignItems: 'center',
        paddingHorizontal: theme.spacing.sm,
        gap: theme.spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
        ...theme.shadow.light,
      }}>

        <HeaderIconButton
          icon="arrow-back"
          accessibilityLabel="Back to matches"
          onPress={onBackToMatches}
        />

        {/* ── SCOREBOARD ── */}
        <View style={{ justifyContent: 'center' }}>
          <Text style={[labelStyle, { marginBottom: 2 }]}>Scoreboard</Text>
          <View style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: theme.radius.sm,
            overflow: 'hidden',
            backgroundColor: colors.bg,
          }}>
            {/* Header row */}
            <View style={{
              flexDirection: 'row',
              backgroundColor: colors.headerBg,
              borderBottomWidth: 1,
              borderColor: colors.border,
              height: layout.scoreboardRowHeight,
              alignItems: 'center',
            }}>
              <Text style={{ width: layout.scoreboardHeaderWidth, color: colors.headerText, fontSize: sizes.tableCell, fontWeight: weights.bold, paddingLeft: 6, fontFamily: theme.typography.fontFamily }}>
                Session
              </Text>
              {SESSIONS.map(s => (
                <Text key={s} style={{ width: 24, color: theme.colors.textPrimary, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border, fontFamily: theme.typography.fontFamily }}>
                  {s}
                </Text>
              ))}
              <Text style={{ width: 28, color: theme.colors.textPrimary, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border, fontFamily: theme.typography.fontFamily }}>
                Total
              </Text>
            </View>

            {/* RED row */}
            <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border, height: layout.scoreboardRowHeight, alignItems: 'center' }}>
              <Text style={{ width: layout.scoreboardHeaderWidth, color: colors.teamA, fontSize: sizes.tableCell, fontWeight: weights.heavy, paddingLeft: 6, fontFamily: theme.typography.fontFamily }}>
                RED
              </Text>
              {SESSIONS.map(s => (
                <Text key={s} style={{ width: 24, color: theme.colors.textPrimary, fontSize: sizes.tableCell, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border, fontFamily: theme.typography.fontFamily }}>
                  {getSessionScore('RED', s) || '-'}
                </Text>
              ))}
              <Text style={{ width: 28, color: theme.colors.textPrimary, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border, fontFamily: theme.typography.fontFamily }}>
                {getTotalScore('RED')}
              </Text>
            </View>

            {/* BLUE row */}
            <View style={{ flexDirection: 'row', height: layout.scoreboardRowHeight, alignItems: 'center' }}>
              <Text style={{ width: layout.scoreboardHeaderWidth, color: colors.teamB, fontSize: sizes.tableCell, fontWeight: weights.heavy, paddingLeft: 6, fontFamily: theme.typography.fontFamily }}>
                BLUE
              </Text>
              {SESSIONS.map(s => (
                <Text key={s} style={{ width: 24, color: theme.colors.textPrimary, fontSize: sizes.tableCell, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border, fontFamily: theme.typography.fontFamily }}>
                  {getSessionScore('BLUE', s) || '-'}
                </Text>
              ))}
              <Text style={{ width: 28, color: theme.colors.textPrimary, fontSize: sizes.tableCell, fontWeight: weights.bold, textAlign: 'center', borderLeftWidth: 1, borderColor: colors.border, fontFamily: theme.typography.fontFamily }}>
                {getTotalScore('BLUE')}
              </Text>
            </View>
          </View>
        </View>
        {/* ── RED PLAYER ── */}
        <Pressable
          onPress={() => onSelectWrestler('RED')}
          style={{
            width: 110,
            alignItems: 'center',
            justifyContent: 'center',
            borderLeftWidth: 3,
            borderTopWidth: 1,
            borderRightWidth: 1,
            borderBottomWidth: 1,
            borderLeftColor: theme.colors.error,
            borderTopColor: selectedWrestler === 'RED' ? theme.colors.error : theme.colors.border,
            borderRightColor: selectedWrestler === 'RED' ? theme.colors.error : theme.colors.border,
            borderBottomColor: selectedWrestler === 'RED' ? theme.colors.error : theme.colors.border,
            borderRadius: theme.radius.sm,
            paddingVertical: theme.spacing.xs,
            paddingHorizontal: theme.spacing.xs,
            backgroundColor: selectedWrestler === 'RED' ? `${theme.colors.error}12` : theme.colors.surface,
          }}
        >
          <Text numberOfLines={1} style={teamNameStyle}>{redPlayerName}</Text>
          <Text style={[teamSubStyle, { color: theme.colors.error }]}>RED</Text>
        </Pressable>
        {/* ── BLUE PLAYER ── */}
        <Pressable
          onPress={() => onSelectWrestler('BLUE')}
          style={{
            width: 110,
            alignItems: 'center',
            justifyContent: 'center',
            borderLeftWidth: 3,
            borderTopWidth: 1,
            borderRightWidth: 1,
            borderBottomWidth: 1,
            borderLeftColor: theme.colors.primary,
            borderTopColor: selectedWrestler === 'BLUE' ? theme.colors.primary : theme.colors.border,
            borderRightColor: selectedWrestler === 'BLUE' ? theme.colors.primary : theme.colors.border,
            borderBottomColor: selectedWrestler === 'BLUE' ? theme.colors.primary : theme.colors.border,
            borderRadius: theme.radius.sm,
            paddingVertical: theme.spacing.xs,
            paddingHorizontal: theme.spacing.xs,
            backgroundColor: selectedWrestler === 'BLUE' ? `${theme.colors.primary}12` : theme.colors.surface,
          }}
        >
          <Text numberOfLines={1} style={teamNameStyle}>{bluePlayerName}</Text>
          <Text style={[teamSubStyle, { color: theme.colors.primary }]}>BLUE</Text>
        </Pressable>

        

        {/* ── CENTER HUD ── */}
        <View style={{
          flex: 1,
          height: layout.hudContainerHeight,
          flexDirection: 'row',
          borderRadius: theme.radius.sm,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}>
          {/* Red score panel */}
          <View style={{ width: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.matchScreen.shade1 }}>
            <Text style={[hudScoreStyle, { color: theme.colors.error }]}>{redScore}</Text>
          </View>

          {/* Controls panel */}
<View style={{
  flex: 1,
  backgroundColor: theme.colors.matchScreen.sidePanel1,
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'row',   // ← single row
  gap: 6,
  paddingHorizontal: theme.spacing.sm,
}}>
  

  <View style={{
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    alignItems: 'center',
    borderColor: theme.colors.primary,
    borderWidth: 1,
    borderRadius: theme.radius.sm,
    minWidth: layout.hudTimeMinWidth,
    backgroundColor: isTimerRunning ? theme.colors.primary : 'transparent',
  }}>
    <Text style={[timerTextStyle, { color: isTimerRunning ? '#FFFFFF' : theme.colors.textPrimary }]}>{timerText}</Text>
    <Text style={[sessionLabelStyle, { color: isTimerRunning ? 'rgba(255,255,255,0.8)' : theme.colors.textSecondary }]}>Session {session}</Text>
  </View>

  <Button icon={isTimerRunning ? 'pause' : 'play'} size="sm" onPress={onToggleTimer} />

  <View style={{ width: 1, height: 30, backgroundColor: theme.colors.border }} />

  <Button title="End Session" size="sm" variant="outline" disabled={session !== 1} onPress={onEndSession} />
  <Button title="End Match" size="sm" variant="danger" onPress={onEndMatch} />
  <Button title="Undo" size="sm" variant="outline" disabled={undoDisabled} onPress={onUndo} />
  <Button title="Reset" size="sm" variant="outline" onPress={onResetMatch} />
  <HeaderIconButton icon="shield-checkmark" onPress={() => setPenaltyOpen(true)} />
<HeaderIconButton icon="stats-chart-outline" onPress={() => setStatsOpen(true)} />
{/* <HeaderIconButton icon="analytics-outline" onPress={() => setInsightsOpen(true)} /> */}
</View>

          {/* Blue score panel */}
          <View style={{ width: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.matchScreen.shade1 }}>
            <Text style={[hudScoreStyle, { color: theme.colors.primary }]}>{blueScore}</Text>
          </View>
        </View>


      </View>

      <MatchDetailsBottomSheet visible={statsOpen} title="Match Stats" onClose={() => setStatsOpen(false)}>
        <MatchStatsView logs={logs} redScore={redScore} blueScore={blueScore} />
      </MatchDetailsBottomSheet>

      <MatchDetailsBottomSheet visible={penaltyOpen} title="Penalty Tracker" onClose={() => setPenaltyOpen(false)}>
        <PenaltyTrackerView logs={logs} />
      </MatchDetailsBottomSheet>

      {/* <MatchInsightsModal
        visible={insightsOpen}
        onClose={() => setInsightsOpen(false)}
        logs={logs}
        redScore={redScore}
        blueScore={blueScore}
        redPlayerName={redPlayerName}
        bluePlayerName={bluePlayerName}
        timerText={timerText}
        session={session}
        matchNo={matchNo}
        courtNo={courtNo}
      /> */}
    </>
  );
}
