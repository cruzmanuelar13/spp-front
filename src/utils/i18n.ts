// Etiquetas en pantalla para los valores que la API y los modelos guardan internamente.
// Los valores que se envían o reciben del backend NO cambian; solo cómo se muestran.
type LabelMap = Record<string, string>;

export const RISK_LABEL: LabelMap = { Alto: "Alto", Medio: "Medio", Bajo: "Bajo", "Sin evaluar": "Sin evaluar" };
export const PAYMENT_LABEL: LabelMap = { efectivo: "Efectivo", tarjeta: "Tarjeta", transferencia: "Transferencia bancaria" };
export const CHANNEL_LABEL: LabelMap = { WhatsApp: "WhatsApp", Web: "Web", "Call Center": "Call Center", Tienda: "Tienda" };
export const SEASON_LABEL: LabelMap = {
  Regular: "Regular",
  Navidad: "Navidad",
  "Día de la Madre": "Día de la Madre",
  "Fiestas Patrias": "Fiestas Patrias",
};
export const REASON_LABEL: LabelMap = {
  "Precio alto": "Precio alto",
  "Sin stock": "Sin stock",
  "Demora en respuesta": "Demora en respuesta",
  "Eligió competencia": "Eligió competencia",
  "Cambio de decisión": "Cambio de decisión",
};
export const LIKERT_LABEL: LabelMap = {
  "Totalmente en desacuerdo": "Totalmente en desacuerdo",
  "En desacuerdo": "En desacuerdo",
  "Ni de acuerdo ni en desacuerdo": "Ni de acuerdo ni en desacuerdo",
  "De acuerdo": "De acuerdo",
  "Totalmente de acuerdo": "Totalmente de acuerdo",
};

export function tr<T extends string | null | undefined>(map: LabelMap, key: T): T | string {
  if (key === null || key === undefined) return key;
  return map[key] ?? key;
}
