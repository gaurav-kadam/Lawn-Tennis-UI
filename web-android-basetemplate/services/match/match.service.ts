import ApiService from '../api/api.service';

// ============================================================
// MATCH LIST PARAMS
// ============================================================

export type MatchParams = {
  page?: number;
  page_size?: number;
  status?: 'SCHEDULED' | 'LIVE' | 'COMPLETED';
};

// ============================================================
// CREATE MATCH PAYLOAD
// ============================================================

export type CreateTennisMatchPayload = {
  tournament_code: string;

  match_date: string;
  match_time: string;

  court_no: string;
  match_no: string;

  match_type?: 'SINGLES' | 'DOUBLES';
  match_format?: 'BEST_OF_3' | 'BEST_OF_5';

  match_category?: string;
  age_category?: string;

  gender?: string;
  round?: string | null;

  // Players
  player1?: string | null;
  player2?: string | null;
  player3?: string | null;
  player4?: string | null;

  // Existing backend player fields
  red_player: string;
  blue_player: string;

  // Doubles
  service_order?: string[];

  // Officials
  digital_scorer_id: number;
  referee_1_id: number;
  referee_2_id: number;
};

// ============================================================
// UPDATE MATCH PAYLOAD
// ============================================================

export type UpdateTennisMatchPayload = {
  tournament_code?: string;

  match_date?: string;
  match_time?: string;

  match_no?: string | null;
  court_no?: string | null;

  match_type?: 'SINGLES' | 'DOUBLES';
  match_format?: 'BEST_OF_3' | 'BEST_OF_5';

  match_category?: string;
  age_category?: string;

  gender?: string | null;
  round?: string | null;

  player1?: string | null;
  player2?: string | null;
  player3?: string | null;
  player4?: string | null;

  red_player?: string | null;
  blue_player?: string | null;

  service_order?: string[];

  digital_scorer_id?: number | null;
  referee_1_id?: number | null;
  referee_2_id?: number | null;

  is_active?: boolean;
};

// ============================================================
// POINT PAYLOAD
// ============================================================

export type PointPayload = {
  winner: 'PLAYER1' | 'PLAYER2';

  point_type?:
    | 'NORMAL'
    | 'ACE'
    | 'WINNER'
    | 'FORCED_ERROR'
    | 'UNFORCED_ERROR'
    | 'DOUBLE_FAULT'
    | 'FAULT';

  remarks?: string;
};

// ============================================================
// MATCH SERVICE
// ============================================================

class MatchService {

  // ==========================================================
  // GET MATCHES
  // ==========================================================

  async getMatches(params?: MatchParams) {
    return ApiService.get(
      '/matches',
      params
    );
  }

  // ==========================================================
  // GET SINGLE MATCH
  // ==========================================================

  async getMatchById(id: number) {
    return ApiService.get(
      `/matches/${id}`
    );
  }

  // ==========================================================
  // GET MATCHES BY TOURNAMENT CODE
  // ==========================================================

  async getMatchByTournamentCode(
    tournamentCode: string
  ) {
    return ApiService.get(
      `/getMatchesByTcode/${tournamentCode}`
    );
  }

  // ==========================================================
  // CREATE MATCH
  // ==========================================================

  async createMatch(
    payload: CreateTennisMatchPayload
  ) {
    console.log(
      '========== CREATE MATCH REQUEST =========='
    );

    console.log(
      JSON.stringify(
        payload,
        null,
        2
      )
    );

    return ApiService.post(
      '/matches',
      payload
    );
  }

  // ==========================================================
  // UPDATE MATCH
  // ==========================================================

  async updateMatch(
    id: number,
    payload: UpdateTennisMatchPayload
  ) {
    return ApiService.put(
      `/matches/${id}`,
      payload
    );
  }

  // ==========================================================
  // DELETE MATCH
  // ==========================================================

  async deleteMatch(
    id: number
  ) {
    return ApiService.delete(
      `/matches/${id}`
    );
  }

  // ==========================================================
  // RESTORE MATCH
  // ==========================================================

  async restoreMatch(
    id: number
  ) {
    return ApiService.post(
      `/matches/${id}/restore`,
      {}
    );
  }

  // ==========================================================
  // LIVE SCOREBOARD
  // ==========================================================

  async getScoreboard(
    matchId: number
  ) {
    return ApiService.get(
      `/matches/${matchId}/scoreboard`
    );
  }

  // ==========================================================
  // RECORD POINT
  // ==========================================================

  async addPoint(
    matchId: number,
    payload: PointPayload
  ) {
    return ApiService.post(
      `/matches/${matchId}/points`,
      payload
    );
  }

  // ==========================================================
  // UNDO POINT
  // ==========================================================

  async undoPoint(
    matchId: number
  ) {
    return ApiService.post(
      `/matches/${matchId}/undo`,
      {}
    );
  }

  // ==========================================================
  // POINT LOGS
  // ==========================================================

  async getLogs(
    matchId: number
  ) {
    return ApiService.get(
      `/matches/${matchId}/logs`
    );
  }

  // ==========================================================
  // SCORE SHEET
  // ==========================================================

  async getScoreSheetByMatchId(
    matchId: number
  ) {
    return ApiService.get(
      `/score-sheets/${matchId}`
    );
  }
}

export default new MatchService();