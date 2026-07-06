import ApiService from '../api/api.service';

export type TournamentParams = {
  page?: number;
  page_size?: number;
  is_active?: boolean;
};

class TournamentService {

  async getTournaments(params?: TournamentParams) {
    return ApiService.get('/tournaments', params);
  }

  async getTournamentById(id: number) {
    return ApiService.get(`/tournaments/${id}`);
  }

  async createTournament(payload: any) {
    return ApiService.post('/tournaments', payload);
  }

  async updateTournament(id: number, payload: any) {
    return ApiService.put(`/tournaments/${id}`, payload);
  }

  async deleteTournament(id: number) {
    return ApiService.delete(`/tournaments/${id}`);
  }

  async restoreTournament(id: number) {
    return ApiService.post(`/tournaments/${id}/restore`, {});
  }
}

export default new TournamentService();
