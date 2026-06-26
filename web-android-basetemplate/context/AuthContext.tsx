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
  user: any;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>(
  {} as AuthContextType
);

const normalizeRole = (user: any) => {
  const roleValue =
    user?.role ||
    user?.role_name ||
    user?.roleName;

  if (!roleValue) return null;

  if (typeof roleValue === 'string') {
    return roleValue;
  }

  return (
    roleValue?.role_name ||
    roleValue?.name ||
    roleValue?.role ||
    null
  );
};

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const authenticated = await AuthService.isAuthenticated();
      const storedUser = await AuthService.getUser();

      setIsLoggedIn(authenticated);
      setUser(storedUser);
      setRole(normalizeRole(storedUser));
    } catch (err) {
      console.log(err);
      setIsLoggedIn(false);
      setUser(null);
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

    const loggedUser = await AuthService.getUser();

    console.log('LOGGED IN USER:', loggedUser);
    console.log('NORMALIZED ROLE:', normalizeRole(loggedUser));

    setIsLoggedIn(true);
    setUser(loggedUser);
    setRole(normalizeRole(loggedUser));
  };

  const logout = async () => {
    await AuthService.logout();

    setIsLoggedIn(false);
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        loading,
        role,
        user,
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