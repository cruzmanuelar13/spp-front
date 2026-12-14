import { api } from "../lib/axios";
import type { PaginatedPermissions } from "../types/permissions";

export const permissionsService = {

  all(page: number = 1, limit: number = 10) {
    console.log('BUSCAR PERMISSO');
    
    return api.get<PaginatedPermissions>("/permissions", {
      params: { page, limit },
    });
  },
};