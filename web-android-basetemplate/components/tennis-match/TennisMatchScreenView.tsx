import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import MatchBoard from '@/components/tennis-match/MatchBoard';
import { useTennisMatch } from '@/components/tennis-match/hooks/useTennisMatch';
import { useTennisMatchParams } from '@/components/tennis-match/hooks/useTennisMatchParams';

import { getDisplayPoints } from '@/components/tennis-match/logic/tennisLogic';
import { PlayerId } from '@/components/tennis-match/types/tennis.types';

import { useFullscreenStore } from '@/stores/fullscreen.store';
import { useTheme } from '@/theme/themeContext';

import TennisHeader from '@/components/tennis-match/header/TennisHeader';
import { useMatchTimer } from '@/components/tennis-match/hooks/useMatchTimer';

export default function TennisMatchScreenView() {
  const theme = useTheme();
  const router = useRouter();
const {
  player1Name,
  player2Name,
  player3Name,
  player4Name,
  matchType,
  matchFormat,
  matchNo,
  courtNo,
  doublesServeOrder,
  team1DisplayName,
  team2DisplayName,
} = useTennisMatchParams();
  const { height: windowHeight } = useWindowDimensions();

  const {
  status: timerStatus,
  elapsedSeconds,
  start: startTimer,
  pause: pauseTimer,
  stop: stopTimer,
} = useMatchTimer();

  const { setFullscreen } = useFullscreenStore();

  const {
    state,
    addPoint,
    recordMatchAction,
    events,
    undo,
    canUndo,
  } = useTennisMatch(
    team1DisplayName,
    team2DisplayName,
    matchFormat,
    'PLAYER1',
    matchType,
    player3Name,
    player4Name,
    doublesServeOrder
  );

 useEffect(() => {
  if (
    state.matchWinner &&
    timerStatus === 'running'
  ) {
    stopTimer();
  }
}, [
  state.matchWinner,
  timerStatus,
  stopTimer,
]);

  // ============================================================
  // ACTION PLAYER
  //
  // Used for Winner / Unforced Error / Volley.
  // ============================================================

  const [selectedPlayer, setSelectedPlayer] =
    useState<PlayerId>('PLAYER1');

  // ============================================================
  // FULLSCREEN
  // ============================================================

  useEffect(() => {
    setFullscreen(true);

    return () => {
      setFullscreen(false);
    };
  }, []);

  // ============================================================
  // SCORE DISPLAY
  // ============================================================

  const {
    player1Display,
    player2Display,
  } = getDisplayPoints(
    state.player1Points,
    state.player2Points
  );

  const p1Point = state.isTiebreak
    ? String(state.tiebreakPlayer1Points)
    : player1Display;

  const p2Point = state.isTiebreak
    ? String(state.tiebreakPlayer2Points)
    : player2Display;

  const scoringEnabled =
  timerStatus === 'running' &&
  !Boolean(state.matchWinner);

  const matchStatus = state.matchWinner
    ? 'Completed'
    : state.isTiebreak
      ? 'Tiebreak'
      : 'In Progress';

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <View
      style={{
        height: windowHeight,
        backgroundColor: theme.colors.background,
        overflow: 'hidden',
        padding: 8,
      }}
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

     <TennisHeader
          onBack={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/matches');
            }
          }}
          matchCompleted={Boolean(state.matchWinner)}
          courtName={`Court ${courtNo}`}
          elapsedSeconds={elapsedSeconds}
          timerStatus={timerStatus}
          onStart={startTimer}
          onPause={pauseTimer}
          onStop={stopTimer}
          matchNo={matchNo}
        />
      {/* ======================================================
          MAIN MATCH AREA
      ====================================================== */}

     <View
        style={{
        flex: 1,
        minHeight: 0,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderTopWidth: 0,
        borderBottomLeftRadius: theme.radius.md,
        borderBottomRightRadius: theme.radius.md,
        backgroundColor: theme.colors.surface,
      }}
    >
  <MatchBoard
    state={state}
    matchType={matchType}
    matchFormat={matchFormat}

    player1Name={player1Name}
    player2Name={player2Name}
    player3Name={player3Name}
    player4Name={player4Name}

    team1DisplayName={team1DisplayName}
    team2DisplayName={team2DisplayName}

    courtNo={courtNo}

    p1Point={p1Point}
    p2Point={p2Point}

    matchStatus={matchStatus}

    selectedPlayer={selectedPlayer}
    onPlayerChange={setSelectedPlayer}

    onAddPoint={(player) =>
      addPoint(
        player,
        elapsedSeconds
      )
    }

    onMatchAction={(action, player) =>
      recordMatchAction(
        action,
        player,
        elapsedSeconds
      )
    }
  onUndo={undo}
  canUndo={canUndo}
  scoringEnabled={scoringEnabled}
  recentEvents={events}
/>
</View>
</View>
  );
}