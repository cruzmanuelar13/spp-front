export interface User {
  id: number;
  email: string;
  name: string;
  role_id: number;
  created_at: string;
  role: {
    id: number;
    name: string;
  };
}

export interface PaginatedUsers {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}