export interface PredictionByDay {
  prediction_date: string;
  total_predicted: number;
}

export interface PredictionByProduct {
  product_id: number;
  name: string;
  category: string;
  total_predicted: number;
}

export interface LatestPredictions {
  hasPredictions: boolean;
  modelId?: number;
  generatedAt?: string;
  totalPredictedOverall: number;
  byDay: PredictionByDay[];
  byProduct: PredictionByProduct[];
}

export interface GeneratePredictionsResult {
  success: boolean;
  model_id: number;
  days_ahead: number;
  total_predicted_overall: number;
  by_day: PredictionByDay[];
  by_product: { product_id: number; name: string; total_predicted: number }[];
}