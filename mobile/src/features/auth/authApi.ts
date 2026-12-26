import { apiRequest } from "../../lib/api";

import type {
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  UserProfile,
  ProfileUpdate,
} from "./types";

export async function registerCitizen(
  payload: RegisterRequest
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginCitizen(
  payload: LoginRequest
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getProfile(
  token: string
): Promise<UserProfile> {
  return apiRequest<UserProfile>(
    "/me",
    { method: "GET" },
    token
  );
}

export async function updateProfile(
  token: string,
  payload: ProfileUpdate
): Promise<UserProfile> {
  return apiRequest<UserProfile>(
    "/me",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    token
  );
}