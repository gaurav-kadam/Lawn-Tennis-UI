import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import {
  MatchEvent,
  useMatchScore,
  useMatchSession,
  useMatchTimer,
} from '@/components/match';

import { MatchAgeCategory } from '@/components/match/constants/matchConfig';
import MatchHeader from '@/components/match/header/MatchHeader';
import MatchBody from '@/components/match/layout/MatchBody';
import SessionEndModal from '@/components/match/session/SessionEndModal';
import MatchResultModal from '@/components/results/MatchResultModal';
import { createKustiLog } from '@/services/kustiLogApi';
import { useTheme } from '@/theme/themeContext';

export default function MatchScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();

  const rawAgeCategory = params.ageCategory as string;

  const ageCategory: MatchAgeCategory =
  rawAgeCategory === 'UNDER_17' || rawAgeCategory === 'OPEN'
    ? rawAgeCategory
    : 'OPEN';

  const redPlayerName =
    (params.redPlayerName as string) || 'Red Player';

  const bluePlayerName =
    (params.bluePlayerName as string) || 'Blue Player';

  const matchNo = (params.matchNo as string) || '';
  const courtNo = (params.courtNo as string) || '';

  const logAction = (action: string, data?: any) => {
    console.log(
      `%c[KUSHTI MATCH] ${action}`,
      'color: #4F46E5; font-weight: bold;',
      data || ''
    );
  };

  const score = useMatchScore();

  const timer = useMatchTimer({
    onTimeEnd: () => {
      logAction('TIME ENDED');
      session.openSessionEnd();
    },
    ageCategory,
  });

  const session = useMatchSession({
    redScore: score.redScore,
    blueScore: score.blueScore,
    resetSessionScore: score.resetSessionScore,
    resetTimer: timer.resetTimer,
  });

  const handleSelectWrestler = (wrestler: any) => {
    logAction('WRESTLER SELECTED', wrestler);
    score.setSelectedWrestler(wrestler);
  };

  const handleToggleTimer = () => {
    logAction(timer.running ? 'TIMER PAUSED' : 'TIMER STARTED');
    timer.toggleTimer();
  };

  const handleAddEvent = async (event: MatchEvent) => {
    try {
      logAction('EVENT SAVED', {
        wrestler: event.wrestler,
        move: event.move,
        points: event.points,
        remarks: event.remarks,
        redScoreBefore: score.redScore,
        blueScoreBefore: score.blueScore,
      });

      const nextRedScore =
        event.wrestler === 'RED'
          ? score.redScore + event.points
          : score.redScore;

      const nextBlueScore =
        event.wrestler === 'BLUE'
          ? score.blueScore + event.points
          : score.blueScore;

      score.addEvent(event, timer.running);

      await createKustiLog({
        session: session.session,
        time: timer.timerText,
        wrestler: event.wrestler || '',
        move: event.move || '',
        points: event.points || 0,
        point_type: event.type || '',
        remarks: event.remarks || '',
        red_score: nextRedScore,
        blue_score: nextBlueScore,
      });

      console.log('Kusti log saved to backend');
    } catch (error) {
      console.log('Failed to save kusti log:', error);
    }
  };

  const handleUndo = () => {
    logAction('UNDO LAST EVENT', score.logs[0]);
    score.undoLast();
  };

  const handleResetMatch = () => {
    logAction('MATCH RESET', {
      redScore: score.redScore,
      blueScore: score.blueScore,
      session: session.session,
    });

    score.resetScore();
    timer.resetTimer();
    session.resetSession();
  };

  const handleEndMatch = () => {
    logAction('MATCH ENDED', {
      finalRedScore: score.redScore,
      finalBlueScore: score.blueScore,
      session: session.session,
      logs: score.logs,
    });

    timer.stopTimer();
    session.endMatch();
  };

  const handleContinueSession = () => {
    logAction('SESSION CONTINUED', {
      nextSession: session.session + 1,
    });

    session.continueSession();
  };

  const handleCloseResult = () => {
    logAction('RESULT MODAL CLOSED');
    session.setShowResultModal(false);
  };

  return (
    <View
      style={{
        flex: 1,
        overflow: 'hidden',
        backgroundColor: theme.colors.surface,
      }}
    >
      <MatchHeader
        redPlayerName={redPlayerName}
        bluePlayerName={bluePlayerName}
        matchNo={matchNo}
        courtNo={courtNo}
        selectedWrestler={score.selectedWrestler}
        onSelectWrestler={handleSelectWrestler}
        redScore={score.redScore}
        blueScore={score.blueScore}
        logs={score.logs}
        session={session.session}
        onToggleTimer={handleToggleTimer}
        onEndMatch={handleEndMatch}
        onUndo={handleUndo}
        onResetMatch={handleResetMatch}
        onEndSession={() => session.openSessionEnd()}
        undoDisabled={score.logs.length === 0}
        timeLeft={timer.secondsLeft}
        totalTime={timer.totalTime}
        isRunning={timer.running}
      />

      <MatchBody
        selectedWrestler={score.selectedWrestler}
        logs={score.logs}
        running={timer.running}
        onAddEvent={handleAddEvent}
      />

      <SessionEndModal
        visible={session.sessionModalOpen}
        session={session.session}
        leaderText={session.leaderText}
        onContinue={handleContinueSession}
      />

      <MatchResultModal
        visible={session.showResultModal}
        results={session.sessionResults}
        onClose={handleCloseResult}
      />
    </View>
  );
}