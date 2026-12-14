import { api } from "../lib/axios";
import type { PaginatedRoles, Role } from "../types/roles";

export interface CreateRolePayload {
  name: string;
  description: string;
  permissions: number[];
}

export const rolesService = {
  all(page: number = 1, limit: number = 10) {
    return api.get<PaginatedRoles>("/roles", {
      params: { page, limit },
    });
  },

  
  create(payload: CreateRolePayload) {
    return api.post<Role>("/roles", payload);
  },
};