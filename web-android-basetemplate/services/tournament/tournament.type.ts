export interface Tournament {
  id?: number;
  tournament_name: string;
  start_date: string;
  end_date: string;
  state: string;
  city: string;
  venue: string;
  section: string;
  gender: string;
  // Add these lines specifically:
  tournament_code?: string;
  is_active?: boolean;
}