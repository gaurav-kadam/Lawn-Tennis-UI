import ApiService from '../api/api.service';

class TeamService {

  async getTeams() {
    return ApiService.get('/teams');
  }

  async getTeamById(id: number) {
    return ApiService.get(`/teams/${id}`);
  }

  async createTeam(data: any) {
    const payload = this.mapToBackend(data);
    return ApiService.post('/teams', payload);
  }

  async updateTeam(id: number, data: any) {
    const payload = this.mapToBackend(data);
    return ApiService.put(`/teams/${id}`, payload);
  }

  async deleteTeam(id: number) {
    return ApiService.delete(`/teams/${id}`);
  }

  /**
   * Transforms frontend camelCase keys to backend snake_case keys
   */
  private mapToBackend(data: any) {
    return {
      team_name: data.teamName,
      short_name: data.shortName,
      gender: data.gender,
      state: data.state,
      city: data.city,
      section: data.section,
      head_coach: data.headCoach,
      coach: data.coach,
      manager: data.manager,
      player_file: data.playerFile || null
    };
  }
}

export default new TeamService();