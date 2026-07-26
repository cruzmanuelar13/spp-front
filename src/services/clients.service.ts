import { api } from "../lib/axios";
import type { Client, CreateClientPayload, PaginatedClients } from "../types/clients";

export const clientsService = {
  all(page: number = 1, limit: number = 10) {
    return api.get<PaginatedClients>("/clients", { params: { page, limit } });
  },

  create(payload: CreateClientPayload) {
    return api.post<Client>("/clients", payload);
  },
};