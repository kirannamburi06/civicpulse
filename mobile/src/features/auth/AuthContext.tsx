import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  loginCitizen,
  registerCitizen,
  getProfile,
  updateProfile,
} from "./authApi";

import {
  saveToken,
  getToken,
  removeToken,
} from "./session";

import { ApiError } from "../../lib/api";

import type {
  LoginRequest,
  RegisterRequest,
  UserProfile,
  ProfileUpdate,
} from "./types";

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  editProfile: (payload: ProfileUpdate) => Promise<void>;
  restoreSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(
  null
);

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function isSessionInvalid(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.statusCode === 401 || error.statusCode === 403)
  );
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function clearSession() {
    setUser(null);
    setToken(null);
    await removeToken();
  }

  async function restoreSession() {
    setLoading(true);
    setError(null);

    try {
      const storedToken = await getToken();

      if (!storedToken) {
        setUser(null);
        setToken(null);
        return;
      }

      const profile = await getProfile(storedToken);

      setToken(storedToken);
      setUser(profile);
    } catch (err) {
      setUser(null);
      setToken(null);

      if (isSessionInvalid(err)) {
        try {
          await clearSession();
          setError("Session expired. Please sign in again.");
        } catch (storageError) {
          setError(getErrorMessage(storageError));
        }
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void restoreSession();
  }, []);

  async function login(payload: LoginRequest) {
    setLoading(true);
    setError(null);

    try {
      const response = await loginCitizen(payload);
      const profile = await getProfile(response.access_token);

      await saveToken(response.access_token);

      setToken(response.access_token);
      setUser(profile);
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function register(payload: RegisterRequest) {
    setLoading(true);
    setError(null);

    try {
      const response = await registerCitizen(payload);
      const profile = await getProfile(response.access_token);

      await saveToken(response.access_token);

      setToken(response.access_token);
      setUser(profile);
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setLoading(true);
    setError(null);

    try {
      await clearSession();
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function refreshProfile() {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const profile = await getProfile(token);
      setUser(profile);
    } catch (err) {
      if (isSessionInvalid(err)) {
        try {
          await clearSession();
          setError("Session expired. Please sign in again.");
        } catch (storageError) {
          setError(getErrorMessage(storageError));
        }
      } else {
        setError(getErrorMessage(err));
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function editProfile(payload: ProfileUpdate) {
    if (!token) {
      throw new Error("Please sign in first.");
    }

    setLoading(true);
    setError(null);

    try {
      const profile = await updateProfile(token, payload);
      setUser(profile);
    } catch (err) {
      if (isSessionInvalid(err)) {
        try {
          await clearSession();
          setError("Session expired. Please sign in again.");
        } catch (storageError) {
          setError(getErrorMessage(storageError));
        }
      } else {
        setError(getErrorMessage(err));
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        refreshProfile,
        editProfile,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}