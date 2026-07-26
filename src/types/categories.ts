export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface PaginatedCategories {
  data: Category[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}