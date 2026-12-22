# Web Application (`src/`)

This folder contains the **TanStack Start + React + TypeScript + Tailwind CSS** web application that presents the project overview, collects car details for price prediction, and displays model evaluation metrics.

## Key Directories and Files

| Path | Purpose |
| --- | --- |
| `routes/` | File-based pages (`/` Home, `/predict` Price Predictor, `/evaluation` Model Evaluation) and `__root.tsx` app shell (see [`routes/README.md`](./routes/README.md)) |
| `lib/model.json` | Trained model weights, scalers, category lists, dataset counts, evaluation scores, and test samples exported by `../ml/train_model.py` |
| `lib/predict.ts` | TypeScript inference logic (`predictPrice`) and INR currency formatter (`formatRupees`) |
| `components/SiteLayout.tsx` | Shared header navigation, page container, and footer |
| `components/ui/` | Reusable shadcn/ui + Radix UI components |
| `test/` | Vitest unit tests (`predict.test.ts` and `app-routing.test.tsx`) |
| `server.ts` & `start.ts` | TanStack Start SSR entry point and request/CSRF/error middleware |
| `router.tsx` & `routeTree.gen.ts` | TanStack Router configuration and auto-generated route tree (do not edit `routeTree.gen.ts` by hand) |
| `styles.css` | Tailwind CSS v4 entry and theme color tokens |

## How Prediction Works in the Frontend

1. `src/routes/predict.tsx` validates user input (`car_name`, `year`, `km_driven`, `fuel`, `seller_type`, `transmission`, `owner`).
2. It calls `predictPrice()` from `src/lib/predict.ts`.
3. `predictPrice()` reads the intercept, `StandardScaler` mean/scale values, and one-hot coefficients from `src/lib/model.json`, computes `log(price)`, and returns `Math.exp(logPrice)` in Indian Rupees.
4. `src/test/predict.test.ts` verifies that `predictPrice()` matches the Python scikit-learn predictions saved in `model.json` (`samples`) within `1e-6` relative tolerance.

## Common Commands

Run from the repository root:

```bash
bun install      # or: npm install
bun run dev      # Start local dev server (http://localhost:3000)
bun run build    # Build production bundle
bun run test     # Run Vitest unit tests
bun run lint     # Run ESLint
```
