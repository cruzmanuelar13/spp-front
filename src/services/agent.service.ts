import { api } from "../lib/axios";
import type {
  AlertaPedido,
  Indicadores,
  ResultadoReentrenamiento,
  SaludAgente,
  VersionModelo,
} from "../types/agent";

export const agentService = {
  indicadores(desde?: string, hasta?: string) {
    return api.get<Indicadores>("/agent/indicadores", { params: { desde, hasta } });
  },

  alertas() {
    return api.get<{ data: AlertaPedido[] }>("/agent/alertas");
  },

  salud() {
    return api.get<SaludAgente>("/agent/salud");
  },

  modelos() {
    return api.get<{ versiones: VersionModelo[] }>("/agent/modelos");
  },

  reentrenar() {
    // El reentrenamiento entrena 8 modelos: puede tardar varios segundos
    return api.post<ResultadoReentrenamiento>("/agent/reentrenar", undefined, { timeout: 180000 });
  },
};
