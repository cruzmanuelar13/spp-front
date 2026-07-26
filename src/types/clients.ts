export interface Client {
  id: number;
  name: string;
  phone: string;
  created_at: string;
}

export interface PaginatedClients {
  data: Client[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateClientPayload {
  name: string;
  phone: string;
}