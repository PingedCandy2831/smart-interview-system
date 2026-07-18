import api from "@/lib/api";

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export async function login(data: LoginCredentials): Promise<TokenResponse> {
  const response = await api.post("/auth/login", data);
  return response.data;
}

export async function register(data: RegisterData): Promise<User> {
  const response = await api.post("/auth/register", data);
  return response.data;
}

export async function getMe(): Promise<User> {
  const response = await api.get("/auth/me");
  return response.data;
}
