export interface Permission {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface PaginatedPermissions {
  data: Permission[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}