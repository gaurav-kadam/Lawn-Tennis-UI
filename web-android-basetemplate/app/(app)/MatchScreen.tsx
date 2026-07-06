import {
  MatchEvent,
  useMatchScore,
  useMatchSession,
  useMatchTimer,
} from '@/components/match';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { View } from 'react-native';

import { MatchAgeCategory } from '@/components/match/constants/matchConfig';
import MatchHeader from '@/components/match/header/MatchHeader';
import MatchBody from '@/components/match/layout/MatchBody';
import MatchSidePanel from '@/components/match/side-panel/MatchSidePanel';
import SessionEndModal from '@/components/match/session/SessionEndModal';
import MatchResultModal from '@/components/results/MatchResultModal';
import { createKustiLog } from '@/services/kustiLogApi';
import { useFullscreenStore } from '@/stores/fullscreen.store';
import { useTheme } from '@/theme/themeContext';
import { checkInstantVictory } from '@/utils/matchVictoryLogic';

export default function MatchScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();
  const router = useRouter();

  const { setFullscreen } = useFullscreenStore();

  useEffect(() => {
    setFullscreen(true);

    return () => setFullscreen(false);
  }, []);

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
  const matchId = Number(params.matchId || 0);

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
    const nextRedScore =
      event.type === 'PENALTY' && event.wrestler === 'BLUE'
        ? score.redScore + event.points
        : event.type !== 'PENALTY' && event.wrestler === 'RED'
        ? score.redScore + event.points
        : score.redScore;

    const nextBlueScore =
      event.type === 'PENALTY' && event.wrestler === 'RED'
        ? score.blueScore + event.points
        : event.type !== 'PENALTY' && event.wrestler === 'BLUE'
        ? score.blueScore + event.points
        : score.blueScore;

    logAction('EVENT SAVED', {
      wrestler: event.wrestler,
      move: event.move,
      type: event.type,
      points: event.points,
      remarks: event.remarks,
      redScoreBefore: score.redScore,
      blueScoreBefore: score.blueScore,
      nextRedScore,
      nextBlueScore,
    });

    score.addEvent(event, timer.running);

    const victoryResult = checkInstantVictory({
      eventType: `${event.move || ''} ${event.type || ''}`,
      corner: event.wrestler || '',
      redRoundScore: nextRedScore,
      blueRoundScore: nextBlueScore,
    });

    console.log('VICTORY CHECK RESULT:', victoryResult);

    if (victoryResult.shouldEndMatch) {
      logAction('AUTO MATCH ENDED', victoryResult);
      timer.stopTimer();

      setTimeout(() => {
        session.endMatch({
          forceEnd: true,
          victoryResult,
        });
      }, 100);
    }

    try {
      await createKustiLog({
        match_id: matchId,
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
    session.endMatch({ forceEnd: true });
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

  const handleBackToMatches = () => {
    router.replace('/matches');
  };

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: theme.colors.surface }}>

      {/* LEFT COLUMN: header + scoring body */}
      <View style={{ flex: 1, flexDirection: 'column', minWidth: 0 }}>
        <View style={{ zIndex: 10 }}>
          <MatchHeader
            matchNo={matchNo}
            courtNo={courtNo}
            redScore={score.redScore}
            blueScore={score.blueScore}
            logs={score.logs}
            session={session.session}
            onEndMatch={handleEndMatch}
            onUndo={handleUndo}
            onResetMatch={handleResetMatch}
            onEndSession={() => session.openSessionEnd()}
            undoDisabled={score.logs.length === 0}
            timerText={timer.timerText}
            isTimerRunning={timer.running}
            onToggleTimer={handleToggleTimer}
            onBackToMatches={handleBackToMatches}
          />
        </View>

        <View style={{ flex: 1 }}>
          <MatchBody
            selectedWrestler={score.selectedWrestler}
            onSelectWrestler={handleSelectWrestler}
            redPlayerName={redPlayerName}
            bluePlayerName={bluePlayerName}
            running={timer.running}
            timerString={timer.timerText}
            session={session.session}
            onAddEvent={handleAddEvent}
          />
        </View>
      </View>

      {/* RIGHT COLUMN: activity log full height */}
      <View style={{ width: 300, flexShrink: 0, paddingVertical: 8, paddingRight: 8 }}>
        <MatchSidePanel logs={score.logs} />
      </View>

      {/* MODALS */}
      <SessionEndModal
        visible={session.sessionModalOpen}
        session={session.session}
        leaderText={session.leaderText}
        onContinue={handleContinueSession}
      />

      <MatchResultModal
        visible={session.showResultModal}
        results={session.sessionResults}
        finalResult={session.finalResult}
        matchId={matchId}
        matchNo={matchNo}
        courtNo={courtNo}
        redPlayerName={redPlayerName}
        bluePlayerName={bluePlayerName}
        logs={score.logs}
        onClose={handleCloseResult}
        onExit={handleBackToMatches}
      />
    </View>
  );
}
