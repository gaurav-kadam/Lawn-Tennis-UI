export type MatchWinner = 'RED' | 'BLUE' | 'DRAW';

export type VictoryResult = {
  shouldEndMatch: boolean;
  winner: 'RED' | 'BLUE' | null;
  victoryType:
    | 'FALL'
    | 'TECHNICAL_SUPERIORITY'
    | 'DISQUALIFICATION'
    | 'POINTS'
    | null;
  classificationCode: string | null;
  redClassificationPoints: number;
  blueClassificationPoints: number;
};

export type SessionResult = {
  session: number;
  redScore: number;
  blueScore: number;
};

export type MatchFinalResult = {
  victoryResult?: VictoryResult | null;
};