export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  created_at: string;
  category: {
    id: number;
    name: string;
  };
}

export interface PaginatedProducts {
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateProductPayload {
  name: string;
  description?: string;
  price: number;
  category_id: number;
}