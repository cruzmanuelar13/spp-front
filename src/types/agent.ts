export interface Indicadores {
  cerrados: number;
  ganados: number;
  perdidos: number;
  abiertos: number;
  i1: { valor: number | null; unidad: string; base: number };
  i2: { valor: number | null; unidad: string; base: number; evaluados: number };
  i3: { valor: number | null; unidad: string; base: number };
  i4: {
    mediana: number | null;
    etiqueta: string | null;
    moda: number | null;
    promedio: number | null;
    encuestas: number;
    base: number;
    base_etiqueta: string;
    distribucion: { puntaje: number; etiqueta: string; cantidad: number }[];
  };
  agente: { exactitud_conversion: number | null; evaluados: number };
  por_mes: { mes: string; pedidos: number; conversion: number; tiempo_min: number }[];
  motivos: { motivo: string; cantidad: number }[];
  riesgo_abiertos: Record<"Alto" | "Medio" | "Bajo" | "Sin evaluar", number>;
}

export interface AlertaPedido {
  id: number;
  total: number;
  canal: string;
  created_at: string;
  prob_conversion: number;
  riesgo: "Alto" | "Medio";
  client: { name: string; phone: string };
}

export interface VersionModelo {
  modelo: "modelo_conversion" | "modelo_motivos";
  version: number;
  en_produccion: boolean;
  fecha: string;
  accuracy: number | null;
  f1_score: number | null;
  precision: number | null;
  recall: number | null;
  roc_auc: number | null;
}

export interface SaludAgente {
  estado: string;
  modelo_conversion: number | string;
  modelo_motivos: number | string;
  pedidos_en_historial: number;
}

export interface ResultadoReentrenamiento {
  pedidos_incorporados: number;
  pedidos_reales: number;
  total_pedidos: number;
  conversion: { version: number; f1_score: number; accuracy: number; roc_auc?: number };
  motivos: { version: number; f1_score: number; accuracy: number };
}
