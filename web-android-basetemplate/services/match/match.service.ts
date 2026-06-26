import ApiService from '../api/api.service';

class MatchService {

  async getMatches() {
    return ApiService.get('/matches');
  }

  async getMatchById(id: number) {
    return ApiService.get(`/matches/${id}`);
  }

  async getMatchByTournamentCode(tournamentCode: string) {
    return ApiService.get(`/getMatchesByTcode/${tournamentCode}`);
  }

  async completeMatch(id: number, payload: { winner: string; red_total?: number; blue_total?: number }) {
    return ApiService.put(`/matches/${id}/complete`, payload);
  }

 async createMatch(data: any) {
  return ApiService.post('/matches', data);
}

  async updateMatch(id: number, data: any) {
  return ApiService.put(`/matches/${id}`, data);
}

  async deleteMatch(id: number) {
    return ApiService.delete(`/matches/${id}`);
  }

  // to show the scores in matches table
async getScoreSheetByMatchId(matchId: number) {
  return ApiService.get(`/score-sheets/${matchId}`);
}

  /**
   * Translates frontend camelCase (from CreateMatchModal) 
   * to backend snake_case (for FastAPI/MySQL)
   */
  private mapToBackend(data: any) {
  return {
    match_date: data.matchDate,
    match_time: data.matchTime,
    court_no: data.courtNo,
    match_no: data.matchNo,

    age_category: data.ageCategory,
    gender: data.gender,

    red_player: data.redPlayer,
    blue_player: data.bluePlayer,

    digital_scorer: data.digitalScorer,
    referee_1: data.referee1,
    referee_2: data.referee2,
    };
  }
}

export default new MatchService();