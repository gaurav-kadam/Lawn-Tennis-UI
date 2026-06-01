import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import AuthService from '../services/auth/auth.service';

type AuthContextType = {

  isLoggedIn: boolean;

  loading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>(
  {} as AuthContextType
);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  const [isLoggedIn, setIsLoggedIn] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    checkAuth();

  }, []);

  const checkAuth = async () => {

    try {

      const authenticated =
        await AuthService.isAuthenticated();

      setIsLoggedIn(authenticated);

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);
    }
  };

  const login = async (
    email: string,
    password: string
  ) => {

    await AuthService.login(
      email,
      password
    );

    setIsLoggedIn(true);
  };

  const logout = async () => {

    await AuthService.logout();

    setIsLoggedIn(false);
  };

  return (

    <AuthContext.Provider
      value={{
        isLoggedIn,
        loading,
        login,
        logout,
      }}
    >

      {children}

    </AuthContext.Provider>
  );
}

export function useAuth() {

  return useContext(AuthContext);
}