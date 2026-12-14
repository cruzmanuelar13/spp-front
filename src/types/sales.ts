export type SaleStatus =
  | "pendiente"
  | "confirmado"
  | "en_preparacion"
  | "listo"
  | "entregado"
  | "cancelado";

export type PaymentMethod = "efectivo" | "tarjeta" | "transferencia";

export type Canal = "WhatsApp" | "Web" | "Call Center" | "Tienda";
export type Temporada = "Regular" | "Navidad" | "Día de la Madre" | "Fiestas Patrias";
export type Riesgo = "Alto" | "Medio" | "Bajo";
export type Resultado = "ganado" | "perdido";

export const CANALES: Canal[] = ["WhatsApp", "Web", "Call Center", "Tienda"];
export const TEMPORADAS: Temporada[] = ["Regular", "Navidad", "Día de la Madre", "Fiestas Patrias"];
export const MOTIVOS = [
  "Precio alto",
  "Sin stock",
  "Demora en respuesta",
  "Eligió competencia",
  "Cambio de decisión",
];

/** Campos que agrega el Agente Inteligente a cada pedido. */
export interface AgentFields {
  canal: Canal;
  temporada: Temporada;
  resultado: Resultado | null;
  motivo_perdido: string | null;
  motivo_estimado: string | null;
  closed_at: string | null;
  prob_conversion: number | null;
  riesgo: Riesgo | null;
  survey: { score: number; comment: string | null } | null;
}


export interface Sale extends AgentFields {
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

export interface SaleDetail extends AgentFields {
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
  canal?: Canal;
  temporada?: Temporada;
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

export interface MotivoSugerido {
  motivo_probable: string;
  alternativas: { motivo: string; probabilidad: number }[];
  modelo_version?: string | number;
}
