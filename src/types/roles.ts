export interface Role {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface PaginatedRoles {
  data: Role[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}