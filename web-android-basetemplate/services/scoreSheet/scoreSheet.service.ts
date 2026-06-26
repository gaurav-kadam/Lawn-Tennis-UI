import ApiService from '../api/api.service';

class ScoreSheetService {
  async createScoreSheet(data: any) {
    return ApiService.post('/score-sheets', data);
  }

  async getScoreSheet(matchId: number) {
    return ApiService.get(`/score-sheets/${matchId}`);
  }
}

export default new ScoreSheetService();