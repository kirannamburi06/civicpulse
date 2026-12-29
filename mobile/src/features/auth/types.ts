export type UserRole = "citizen";

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserSummary {
  id: string;
  name: string;
  role: UserRole;
}

export interface AuthResponse {
  user: UserSummary;
  access_token: string;
  token_type: "bearer";
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface ProfileUpdate {
  name: string;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}