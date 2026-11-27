import { apiRequest } from "@/lib/api/api-client";
import type {
  AuthCredentials,
  LoginResponse,
  User,
} from "@/features/auth/types/auth";

export function login(credentials: AuthCredentials) {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    data: credentials,
  });
}

export function registerUser(credentials: AuthCredentials) {
  return apiRequest<User>("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    data: credentials,
  });
}

export function listUsers() {
  return apiRequest<User[]>("/auth/users");
}

export function getCurrentUser() {
  return apiRequest<User>("/auth/me");
}

export function logout() {
  return apiRequest<void>("/auth/logout", { method: "POST" });
}
