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
  role: string | null;
  login: (email: string, password: string) => Promise<void>;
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
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const authenticated = await AuthService.isAuthenticated();
      const user = await AuthService.getUser();

      setIsLoggedIn(authenticated);
      setRole(user?.role || user?.role_name || null);
    } catch (err) {
      console.log(err);
      setIsLoggedIn(false);
      setRole(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (
    email: string,
    password: string
  ) => {
    await AuthService.login(email, password);

    const user = await AuthService.getUser();

    setIsLoggedIn(true);
    setRole(user?.role || user?.role_name || null);
  };

  const logout = async () => {
    await AuthService.logout();

    setIsLoggedIn(false);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        loading,
        role,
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