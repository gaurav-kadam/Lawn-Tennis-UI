export type PlayerId = 'PLAYER1' | 'PLAYER2';

export type PointValue = '0' | '15' | '30' | '40' | 'AD';

export type MatchFormat = 'BEST_OF_3' | 'BEST_OF_5';

export type SetScore = {
  player1Games: number;
  player2Games: number;
  wasTiebreak: boolean;
  tiebreakPlayer1Points?: number;
  tiebreakPlayer2Points?: number;
};

export type TennisMatchState = {
  player1Name: string;
  player2Name: string;

  matchFormat: MatchFormat;

  server: PlayerId;

  player1Points: number;
  player2Points: number;

  isTiebreak: boolean;
  tiebreakPlayer1Points: number;
  tiebreakPlayer2Points: number;
  tiebreakServeCount: number;

  player1Games: number;
  player2Games: number;

  completedSets: SetScore[];

  player1Sets: number;
  player2Sets: number;

  matchWinner: PlayerId | null;

  history: TennisMatchState[];
};