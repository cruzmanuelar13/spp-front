import { api } from "../lib/axios";
import type {
  CreateSalePayload,
  ImportSalesResult,
  MotivoSugerido,
  PaginatedImports,
  PaginatedSales,
  Resultado,
  Riesgo,
  Sale,
  SaleDetail,
  SaleStatus,
} from "../types/sales";


export const salesService = {
  all(
    page: number = 1,
    limit: number = 10,
    filters: { riesgo?: Riesgo; resultado?: Resultado | "abierto" } = {},
  ) {
    return api.get<PaginatedSales>("/sales", {
      params: { page, limit, ...filters },
    });
  },

  getOne(id: number) {
    return api.get<SaleDetail>(`/sales/${id}`);
  },

  updateStatus(id: number, status: SaleStatus) {
    return api.patch<{ id: number; status: SaleStatus }>(`/sales/${id}/status`, { status });
  },

  evaluar(id: number) {
    return api.post<{ prob_conversion: number; riesgo: Riesgo } | null>(`/sales/${id}/evaluar`);
  },

  motivoSugerido(id: number) {
    return api.get<MotivoSugerido>(`/sales/${id}/motivo-sugerido`);
  },

  cerrar(id: number, resultado: Resultado, motivo_perdido?: string) {
    return api.patch(`/sales/${id}/cerrar`, { resultado, motivo_perdido });
  },

  encuesta(id: number, score: number, comment?: string) {
    return api.post(`/sales/${id}/encuesta`, { score, comment });
  },

  create(payload: CreateSalePayload) {
    return api.post<Sale>("/sales", payload);
  },

  importExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<ImportSalesResult>('/sales/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getImportHistory(page: number = 1, limit: number = 10) {
    return api.get<PaginatedImports>("/sales/import/history", {
      params: { page, limit },
    });
  },

};