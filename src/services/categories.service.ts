import { api } from "../lib/axios";
import type { PaginatedCategories } from "../types/categories";

export const categoriesService = {
  all(page: number = 1, limit: number = 10) {
    return api.get<PaginatedCategories>("/categories", {
      params: { page, limit },
    });
  },
};