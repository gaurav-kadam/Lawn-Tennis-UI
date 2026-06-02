import React, { useState } from 'react';
import { View } from 'react-native';

import {
  MatchEvent,
  useMatchScore,
  useMatchSession,
  useMatchTimer,
} from '@/components/match';

import MatchHeader from '@/components/match/header/MatchHeader';
import MatchBody from '@/components/match/layout/MatchBody';
import SessionEndModal from '@/components/match/session/SessionEndModal';

import MatchResultModal from '@/components/results/MatchResultModal';
import { MatchAgeCategory } from '@/components/match/constants/matchConfig';
import { useTheme } from '@/theme/themeContext';

export default function MatchScreen() {
  const theme = useTheme();

  // UNDER_17 = 2 minutes
  // OPEN = 3 minutes
  const [ageCategory, setAgeCategory] =
  useState<MatchAgeCategory>('OPEN');

  const score = useMatchScore();

  const timer = useMatchTimer({
    onTimeEnd: () => session.openSessionEnd(),
    ageCategory,
  });

  const session = useMatchSession({
    redScore: score.redScore,
    blueScore: score.blueScore,
    resetSessionScore: score.resetSessionScore,
    resetTimer: timer.resetTimer,
  });

  const handleAddEvent = (event: MatchEvent) => {
    score.addEvent(event, timer.running);
  };

  const handleResetMatch = () => {
    score.resetScore();
    timer.resetTimer();
    session.resetSession();
  };

  const handleEndMatch = () => {
    timer.stopTimer();
    session.endMatch();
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
  selectedWrestler={score.selectedWrestler}
  onSelectWrestler={score.setSelectedWrestler}
  redScore={score.redScore}
  blueScore={score.blueScore}
  logs={score.logs}
  session={session.session}
  onToggleTimer={timer.toggleTimer}
  onEndMatch={handleEndMatch}
  onUndo={score.undoLast}
  onResetMatch={handleResetMatch}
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
        onContinue={session.continueSession}
      />

      <MatchResultModal
        visible={session.showResultModal}
        results={session.sessionResults}
        onClose={() => session.setShowResultModal(false)}
      />
    </View>
  );
};