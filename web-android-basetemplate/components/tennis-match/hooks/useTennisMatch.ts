import { useState } from 'react';

import {
  MatchFormat,
  MatchType,
  PlayerId,
  TennisEventType,
  TennisMatchState,
} from '../../tennis-match/types/tennis.types';

import {
  pointWon,
  recordAction,
} from '../../tennis-match/logic/tennisLogic';


function createInitialState(
  player1Name: string,
  player2Name: string,
  matchFormat: MatchFormat,
  firstServer: PlayerId,
  matchType: MatchType = 'SINGLES',
  player3Name: string = '',
  player4Name: string = '',
  doublesServeOrder: PlayerId[] = []
): TennisMatchState {

  /*
   * For Singles:
   *
   * doublesServeOrder = []
   *
   * For Doubles:
   *
   * doublesServeOrder contains the exact
   * four-player serving order selected
   * during match creation.
   */
  const normalizedServeOrder =
    matchType === 'DOUBLES'
      ? doublesServeOrder
      : [];

  /*
   * For Doubles, the first player in the
   * selected service order must become
   * the first server.
   *
   * For Singles, keep the existing
   * firstServer behavior unchanged.
   */
  const initialServer =
    matchType === 'DOUBLES' &&
    normalizedServeOrder.length > 0
      ? normalizedServeOrder[0]
      : firstServer;

  return {

    // =====================================================
    // MATCH CONFIGURATION
    // =====================================================

    matchType,
    matchFormat,


    // =====================================================
    // PLAYERS
    // =====================================================

    player1Name,
    player2Name,
    player3Name,
    player4Name,


    // =====================================================
    // SERVER
    // =====================================================

    server: initialServer,
    serveNumber: 1,

    doublesServeOrder:
      normalizedServeOrder,

    doublesServeIndex:
      matchType === 'DOUBLES' &&
      normalizedServeOrder.length > 0
        ? 0
        : 0,


    // =====================================================
    // CURRENT GAME POINTS
    // =====================================================

    player1Points: 0,
    player2Points: 0,


    // =====================================================
    // TIEBREAK
    // =====================================================

    isTiebreak: false,

    tiebreakPlayer1Points: 0,
    tiebreakPlayer2Points: 0,

    tiebreakServeCount: 0,

    tiebreakFirstServer: null,


    // =====================================================
    // CURRENT SET GAMES
    // =====================================================

    player1Games: 0,
    player2Games: 0,


    // =====================================================
    // COMPLETED SETS
    // =====================================================

    completedSets: [],


    // =====================================================
    // MATCH SET SCORE
    // =====================================================

    player1Sets: 0,
    player2Sets: 0,


    // =====================================================
    // MATCH WINNER
    // =====================================================

    matchWinner: null,


    // =====================================================
    // LAST ACTION
    // =====================================================

    lastAction: null,


    // =====================================================
    // UNDO
    // =====================================================

    history: [],
  };
}


export function useTennisMatch(
  player1Name: string,
  player2Name: string,
  matchFormat: MatchFormat,

  firstServer: PlayerId = 'PLAYER1',

  matchType: MatchType = 'SINGLES',

  player3Name: string = '',

  player4Name: string = '',

  /**
   * Doubles service order selected
   * during match creation.
   *
   * Example:
   *
   * [
   *   'PLAYER1',
   *   'PLAYER3',
   *   'PLAYER2',
   *   'PLAYER4'
   * ]
   */
  doublesServeOrder: PlayerId[] = []
) {

  const [state, setState] =
    useState<TennisMatchState>(() =>
      createInitialState(
        player1Name,
        player2Name,
        matchFormat,
        firstServer,
        matchType,
        player3Name,
        player4Name,
        doublesServeOrder
      )
    );


  // =======================================================
  // ADD DIRECT POINT
  // =======================================================

  const addPoint = (winner: PlayerId) => {

    if (state.matchWinner) {
      return;
    }

    const next = pointWon(
      state,
      winner
    );

    setState(next);
  };


  // =======================================================
  // RECORD MATCH ACTION
  // =======================================================

  const recordMatchAction = (
    action: TennisEventType,
    player: PlayerId
  ) => {

    if (state.matchWinner) {
      return;
    }

    const next = recordAction(
      state,
      action,
      player
    );

    setState(next);
  };


  // =======================================================
  // UNDO
  // =======================================================

  const undo = () => {

    if (state.history.length === 0) {
      return;
    }

    const [
      previous,
      ...remainingHistory
    ] = state.history;

    setState({
      ...previous,

      history:
        remainingHistory,
    });
  };


  // =======================================================
  // RESET MATCH
  // =======================================================

  const resetMatch = () => {

    setState(
      createInitialState(
        player1Name,
        player2Name,
        matchFormat,
        firstServer,
        matchType,
        player3Name,
        player4Name,
        doublesServeOrder
      )
    );
  };


  // =======================================================
  // RETURN API
  // =======================================================

  return {

    state,

    addPoint,

    recordMatchAction,

    undo,

    resetMatch,

    canUndo:
      state.history.length > 0,
  };
}