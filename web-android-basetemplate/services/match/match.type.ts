export interface Match {
  id?: number;
  match_date: string;
  match_time: string;
  court_no: string;
  match_no: string;
  section: string;
  gender: string;
  group_pool: string;
  team_a: string;
  team_b: string;
  digital_scorer: string;
  referee: string;
  umpire_1: string;
  umpire_2?: string;
  time_keeper?: string;
}