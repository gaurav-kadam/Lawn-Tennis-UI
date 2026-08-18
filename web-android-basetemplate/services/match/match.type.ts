export type MatchStatus =
  | 'SCHEDULED'
  | 'LIVE'
  | 'COMPLETED';

export type MatchWinner =
  | 'PLAYER1'
  | 'PLAYER2'
  | null;

export interface Match {
  id: number;

  player1_name: string;
  player2_name: string;

  match_format: 'BEST_OF_3' | 'BEST_OF_5';

  status: MatchStatus;

  server: 'PLAYER1' | 'PLAYER2';

  player1_points: number;
  player2_points: number;

  is_tiebreak: boolean;

  tiebreak_player1_points: number;
  tiebreak_player2_points: number;

  player1_games: number;
  player2_games: number;

  player1_sets: number;
  player2_sets: number;

  winner: MatchWinner;

  court_no?: string | null;
  match_no?: string | null;
  round_name?: string | null;

  is_active: boolean;

  tournament_code?: string | null;

  // Compatibility fields used by existing UI
  red_player?: string;
  blue_player?: string;

  is_completed?: boolean;
}