import ApiService from '../api/api.service';

export type MatchParams = {
  page?: number;
  page_size?: number;
};

class MatchService {

  async getMatches(params?: MatchParams) {
    return ApiService.get('/matches', params);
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

  async restoreMatch(id: number) {
    return ApiService.post(`/matches/${id}/restore`, {});
  }

  async getScoreSheetByMatchId(matchId: number) {
    return ApiService.get(`/score-sheets/${matchId}`);
  }
}

export default new MatchService();
