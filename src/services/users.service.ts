import { api } from "../lib/axios";
import type { PaginatedUsers, User } from "../types/users";

export interface CreateUserPayload {
  email: string;
  name: string;
  password: string;
  role_id: number;
}

export const usersService = {
  all(page: number = 1, limit: number = 10) {
    return api.get<PaginatedUsers>("/users", {
      params: { page, limit },
    });
  },

  getOne(id: number) {
    return api.get<User>(`/users/${id}`);
  },

  create(payload: CreateUserPayload) {
    return api.post<User>("/users", payload);
  },
};