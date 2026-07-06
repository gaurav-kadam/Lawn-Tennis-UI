import ApiService from '../api/api.service';

export type PlayerParams = {
  page?: number;
  page_size?: number;
};

class PlayerService {

  async getPlayers(params?: PlayerParams) {
    return ApiService.get('/players/', params);
  }

  async getPlayerById(id: number) {
    return ApiService.get(`/players/${id}`);
  }

  async createPlayer(data: any) {
    return ApiService.post('/players/', data);
  }

  async updatePlayer(id: number, data: any) {
    return ApiService.put(`/players/${id}`, data);
  }

  async deletePlayer(id: number) {
    return ApiService.delete(`/players/${id}`);
  }

  async restorePlayer(id: number) {
    return ApiService.post(`/players/${id}/restore`, {});
  }
}

export default new PlayerService();
