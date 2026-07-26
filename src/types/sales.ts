export type SaleStatus =
  | "pendiente"
  | "confirmado"
  | "en_preparacion"
  | "listo"
  | "entregado"
  | "cancelado";

export type PaymentMethod = "efectivo" | "tarjeta" | "transferencia";


export interface Sale {
  id: number;
  total: number;
  sale_date: string;
  status: SaleStatus;
  address_delivery: string;
  payment_method: PaymentMethod;
  created_at: string;
  client: {
    id: number;
    name: string;
    phone: string;
  };
  _count: {
    sale_details: number;
  };
}

export interface PaginatedSales {
  data: Sale[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SaleDetail {
  id: number;
  total: number;
  sale_date: string;
  status: SaleStatus;
  address_delivery: string;
  payment_method: PaymentMethod;
  created_at: string;
  client: {
    id: number;
    name: string;
    phone: string;
  };
  user: {
    id: number;
    name: string;
  };
  sale_details: {
    id: number;
    quantity: number;
    unit_price: number;
    subtotal: number;
    product: {
      id: number;
      name: string;
    };
  }[];
}

export interface CreateSaleItemPayload {
  product_id: number;
  quantity: number;
}

export interface CreateSalePayload {
  user_id: number;
  client_id?: number;
  client_name?: string;
  client_phone?: string;
  sale_date: string;
  address_delivery: string;
  payment_method: PaymentMethod;
  status?: SaleStatus;
  items: CreateSaleItemPayload[];
}

export interface ImportSalesResult {
  totalRows: number;
  salesCreated: number;
  errors: { numero_pedido: string | number; row: number; message: string }[];
}

export type ImportStatus = "procesado" | "con_errores" | "error";

export interface SaleImportRecord {
  id: number;
  file_name: string;
  file_type: string;
  file_size: number;
  total_rows: number;
  sales_created: number;
  total_amount: number;
  errors_count: number;
  status: ImportStatus;
  created_at: string;
  user: {
    id: number;
    name: string;
  };
}

export interface PaginatedImports {
  data: SaleImportRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}