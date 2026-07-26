import { api } from "../lib/axios";
import type { CreateProductPayload, PaginatedProducts, Product } from "../types/products";

export const productsService = {
  all(page: number = 1, limit: number = 10) {
    return api.get<PaginatedProducts>("/products", {
      params: { page, limit },
    });
  },

  getOne(id: number) {
    return api.get<Product>(`/products/${id}`);
  },

  create(payload: CreateProductPayload) {
    return api.post<Product>("/products", payload);
  },
};