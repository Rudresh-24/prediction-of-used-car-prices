import { describe, expect, it } from "vitest";
import model from "@/lib/model.json";
import { formatRupees, predictPrice, results, selectedModel } from "@/lib/predict";

describe("price prediction", () => {
  it("gives the same price as the trained Python model", () => {
    expect(model.samples.length).toBeGreaterThan(0);
    for (const sample of model.samples) {
      const price = predictPrice(sample.input);
      expect(Math.abs(price - sample.price) / sample.price).toBeLessThan(1e-6);
    }
  });

  it("selects the model with the higher R² score", () => {
    const best = [...results].sort((a, b) => b.r2 - a.r2)[0];
    expect(selectedModel).toBe(best?.model);
  });

  it("formats prices in Indian Rupees", () => {
    expect(formatRupees(450000)).toBe("₹4,50,000");
  });
});
