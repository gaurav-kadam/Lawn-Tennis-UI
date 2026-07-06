import ApiService from '../api/api.service';

export type OfficialParams = {
  page?: number;
  page_size?: number;
  is_active?: boolean;
};

class OfficialService {
  async getOfficials(params?: OfficialParams) {
    return ApiService.get('/officials', params);
  }

  async createOfficial(data: any) {
    const payload = this.mapToBackend(data);
    return ApiService.post('/officials', payload);
  }

  async updateOfficial(id: number, data: any) {
    const payload = this.mapToBackend(data);
    return ApiService.put(`/officials/${id}`, payload);
  }

  async deleteOfficial(id: number) {
    return ApiService.delete(`/officials/${id}`);
  }

  async restoreOfficial(id: number) {
    return ApiService.post(`/officials/${id}/restore`, {});
  }

  private mapToBackend(data: any) {
    return {
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      phone_no: data.phoneNo,
      gender: data.gender,
      state: data.state,
      city: data.city,
      dob: data.dob,
    };
  }
}

export default new OfficialService();
