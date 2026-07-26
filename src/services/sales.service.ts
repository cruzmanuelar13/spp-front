import { api } from "../lib/axios";
import type { CreateSalePayload, ImportSalesResult, PaginatedImports, PaginatedSales, Sale, SaleDetail, SaleStatus } from "../types/sales";


export const salesService = {
  all(page: number = 1, limit: number = 10) {
    return api.get<PaginatedSales>("/sales", {
      params: { page, limit },
    });
  },

  getOne(id: number) {
    return api.get<SaleDetail>(`/sales/${id}`);
  },

  updateStatus(id: number, status: SaleStatus) {
    return api.patch<{ id: number; status: SaleStatus }>(`/sales/${id}/status`, { status });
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