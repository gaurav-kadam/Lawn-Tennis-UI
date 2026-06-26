export interface Match {
  id?: number;

  match_date: string;
  match_time: string;
  court_no: string;
  match_no: string;

  age_category: string;
  gender: string;
  weight_category?: string;

  round?: string;

  red_player: string;
  blue_player: string;

  winner?: string;       // "RED" | "BLUE"
  red_total?: number;
  blue_total?: number;

  is_completed?: boolean;

  tournament_code?: string;

  digital_scorer?: string;
  referee_1?: string;
  referee_2?: string;
}
