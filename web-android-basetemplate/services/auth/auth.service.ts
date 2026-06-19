import AsyncStorage from '@react-native-async-storage/async-storage';

import ApiService from '../api/api.service';

class AuthService {
  async login(email: string, password: string) {
    const response = await ApiService.post('/auth/login', {
      email,
      password,
    });

    console.log('LOGIN RESPONSE:', response);

    const token = response?.data?.access_token;

    if (!token) {
      console.log('TOKEN NOT FOUND:', response);
      throw new Error('Login token not found');
    }

    await AsyncStorage.setItem('access_token', token);

    if (response?.data?.user) {
      await AsyncStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      );
}

    console.log(
      'TOKEN AFTER SAVE:',
      await AsyncStorage.getItem('access_token')
    );

    return response;
  }

  async logout() {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('user');
  }

  async getToken() {
    return AsyncStorage.getItem('access_token');
  }

  async getUser() {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  async isAuthenticated() {
    const token = await this.getToken();
    return !!token;
  }
}

export default new AuthService();