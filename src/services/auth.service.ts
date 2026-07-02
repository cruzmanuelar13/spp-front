import { api } from "../lib/axios";

export const AuthService = {

  login(email: string, password: string) {
    return api.post("/auth/login", {
      email,
      password,
    });
  },

  register(name: string, email: string, password: string) {
    return api.post("/auth/register", {
      name,
      email,
      password,
    });
  },

  me() {
    return api.get("/auth/me");
  },

  logout() {
    return api.post("/auth/logout");
  },

  refreshToken() {
    return api.post("/auth/refresh");
  },
};
