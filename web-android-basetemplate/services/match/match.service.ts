import ApiService from '../api/api.service';

class MatchService {

  async getMatches() {
    return ApiService.get('/matches');
  }

  async getMatchById(id: number) {
    return ApiService.get(`/matches/${id}`);
  }

  async createMatch(data: any) {
    const payload = this.mapToBackend(data);
    return ApiService.post('/matches', payload);
  }

  async updateMatch(id: number, data: any) {
    const payload = this.mapToBackend(data);
    return ApiService.put(`/matches/${id}`, payload);
  }

  async deleteMatch(id: number) {
    return ApiService.delete(`/matches/${id}`);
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
      section: data.section,
      gender: data.gender,
      group_pool: data.group,
      team_a: data.teamA,
      team_b: data.teamB,
      digital_scorer: data.digitalScorer,
      referee: data.referee,
      umpire_1: data.umpire1,
      umpire_2: data.umpire2 || "",
      time_keeper: data.timeKeeper || ""
    };
  }
}

export default new MatchService();