import { api } from "../lib/axios";
import type { GeneratePredictionsResult, LatestPredictions } from "../types/predictions";

export const predictionsService = {
  getLatest(days: number = 7) {
    return api.get<LatestPredictions>("/predictions/latest", {
      params: { days },
    });
  },

  train() {
    return api.post("/predictions/train");
  },

  generate(daysAhead: number = 7) {
    return api.post<GeneratePredictionsResult>("/predictions/generate", {
      days_ahead: daysAhead,
    });
  },
};