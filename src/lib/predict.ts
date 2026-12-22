// Runs the trained scikit-learn model in the website.
// All numbers come from src/lib/model.json, which is written by ml/train_model.py.
import model from "./model.json";

/**
 * Input features collected by the `/predict` form and expected by the trained model.
 */
export type CarInput = {
  car_name: string;
  year: number;
  km_driven: number;
  fuel: string;
  seller_type: string;
  transmission: string;
  owner: string;
};

type CategoricalColumn = "car_name" | "fuel" | "seller_type" | "transmission" | "owner";

const categorical: Record<CategoricalColumn, Record<string, number>> = model.categorical;

export const selectedModel = model.selectedModel;
export const results = model.results;
export const dataset = model.dataset;
export const yearRange = model.ranges;

export const options = {
  car_name: Object.keys(categorical.car_name),
  fuel: Object.keys(categorical.fuel),
  seller_type: Object.keys(categorical.seller_type),
  transmission: Object.keys(categorical.transmission),
  owner: ["First Owner", "Second Owner", "Third Owner", "Fourth & Above Owner"],
};

/**
 * Predicts the resale price (in INR) for a used car using the trained weights
 * exported to `src/lib/model.json`.
 *
 * Mirrors the Python scikit-learn pipeline:
 * 1. Standardizes `year` and `km_driven` using the training mean and scale.
 * 2. Adds the learned coefficient for each matching one-hot categorical value.
 * 3. Exponentiates the resulting `log(price)` back into Indian Rupees.
 */
export function predictPrice(input: CarInput): number {
  const { year, km_driven } = model.numeric;
  let logPrice = model.intercept;
  logPrice += year.coef * ((input.year - year.mean) / year.scale);
  logPrice += km_driven.coef * ((input.km_driven - km_driven.mean) / km_driven.scale);

  const columns: CategoricalColumn[] = ["car_name", "fuel", "seller_type", "transmission", "owner"];
  for (const column of columns) {
    logPrice += categorical[column][input[column]] ?? 0;
  }
  return Math.exp(logPrice);
}

/** Formats a numeric rupee amount using the Indian numbering system (e.g. ₹4,50,000). */
export function formatRupees(value: number): string {
  return "₹" + Math.round(value).toLocaleString("en-IN");
}
