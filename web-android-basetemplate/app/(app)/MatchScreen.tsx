import React from 'react';
import { View } from 'react-native';

import MatchHeader from '@/components/match/header/MatchHeader';
import MatchBody from '@/components/match/layout/MatchBody';
import SessionEndModal from '@/components/match/session/SessionEndModl';

import MatchResultModal from '@/components/results/MatchResultModal';

import {
  MatchEvent,
  useMatchScore,
  useMatchSession,
  useMatchTimer,
} from '@/components/match';
import { useTheme } from '@/theme/themeContext';

export default function MatchScreen() {
  const theme = useTheme();

  const score = useMatchScore();

  const session = useMatchSession({
    redScore: score.redScore,
    blueScore: score.blueScore,
    resetSessionScore: score.resetSessionScore,
    resetTimer: () => timer.resetTimer(),
  });

  const timer = useMatchTimer({
    onTimeEnd: session.openSessionEnd,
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
        timer={timer.timerText}
        running={timer.running}
        session={session.session}
        onToggleTimer={timer.toggleTimer}
        onEndMatch={handleEndMatch}
        onUndo={score.undoLast}
        undoDisabled={score.logs.length === 0}
        onResetMatch={handleResetMatch}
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
}


