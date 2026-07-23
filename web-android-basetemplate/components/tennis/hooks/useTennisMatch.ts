import { useState } from 'react';
import {
  MatchFormat,
  PlayerId,
  TennisMatchState,
} from '../types/tennis.types';
import { pointWon } from '../logic/tennisLogic';

function createInitialState(
  player1Name: string,
  player2Name: string,
  matchFormat: MatchFormat,
  firstServer: PlayerId
): TennisMatchState {
  return {
    player1Name,
    player2Name,
    matchFormat,
    server: firstServer,

    player1Points: 0,
    player2Points: 0,

    isTiebreak: false,
    tiebreakPlayer1Points: 0,
    tiebreakPlayer2Points: 0,
    tiebreakServeCount: 0,

    player1Games: 0,
    player2Games: 0,

    completedSets: [],

    player1Sets: 0,
    player2Sets: 0,

    matchWinner: null,

    history: [],
  };
}

export function useTennisMatch(
  player1Name: string,
  player2Name: string,
  matchFormat: MatchFormat,
  firstServer: PlayerId = 'PLAYER1'
) {
  const [state, setState] = useState<TennisMatchState>(() =>
    createInitialState(player1Name, player2Name, matchFormat, firstServer)
  );

  const addPoint = (winner: PlayerId) => {
    if (state.matchWinner) return; // Match संपला असेल तर काही करू नकोस

    const next = pointWon(state, winner);
    setState(next);
  };

  const undo = () => {
    const previous = state.history[0];
    if (!previous) return; // History रिकामी असेल तर काही करू नकोस

    setState(previous);
  };

  const resetMatch = () => {
    setState(
      createInitialState(player1Name, player2Name, matchFormat, firstServer)
    );
  };

  return {
    state,
    addPoint,
    undo,
    resetMatch,
    canUndo: state.history.length > 0,
  };
}