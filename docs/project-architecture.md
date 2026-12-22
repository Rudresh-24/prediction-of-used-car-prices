# Project Architecture

This document explains how the **Used Car Price Prediction** repository is organized and how data flows from the raw CarDekho CSV dataset to the live prediction website.

## High-Level Design

Unlike a traditional split React + Flask setup, this project uses an **offline Python training pipeline paired with in-app TypeScript inference**:

1. **Offline ML Training (`ml/train_model.py`)**: Reads `ml/Car details v3.csv`, cleans the data, trains and compares Linear Regression and Lasso Regression with scikit-learn, saves the winning pipeline to `ml/car_price_model.joblib`, and exports its learned parameters to `src/lib/model.json`.
2. **Web Application (`src/`)**: A **TanStack Start** (React 19 + TypeScript + Tailwind CSS v4 + Vite) application that reads `src/lib/model.json` directly via `src/lib/predict.ts` to compute instant predictions and display real evaluation metrics.

> **Why there is no Flask/FastAPI server:** As noted in `AGENTS.md`, edge/serverless hosting targets (such as Cloudflare Workers via Nitro or static/edge bundles) cannot run a Python Flask process directly. Exporting the linear model's scaler parameters and one-hot coefficients to `src/lib/model.json` lets the TypeScript web app execute the exact same mathematical formula with zero network latency and zero extra backend server cost.

## End-to-End Data Flow

```mermaid
flowchart LR
    CSV["ml/Car details v3.csv (8,128 raw rows)"] --> Train["ml/train_model.py (Clean, 80/20 Split, Train & Evaluate)"]
    Train --> Joblib["ml/car_price_model.joblib (Saved sklearn Pipeline)"]
    Train --> JSON["src/lib/model.json (Weights, Scalers, Metrics, Test Samples)"]
    JSON --> PredictTS["src/lib/predict.ts (predictPrice & formatRupees)"]
    PredictTS --> UI_Predict["src/routes/predict.tsx (/predict Form & Result)"]
    PredictTS --> UI_Eval["src/routes/evaluation.tsx (/evaluation Metrics Table)"]
    PredictTS --> UI_Home["src/routes/index.tsx (/ Overview)"]
```

## Component Breakdown

### 1. Machine Learning Layer (`ml/`)

- **Input Data:** `ml/Car details v3.csv` (`8,128` rows, `13` columns).
- **Cleaning & Feature Engineering (`ml/train_model.py`):**
  - Keeps 8 columns: `name`, `year`, `selling_price`, `km_driven`, `fuel`, `seller_type`, `transmission`, `owner`.
  - Drops rows with missing values and removes duplicate rows.
  - Excludes rows where `owner == "Test Drive Car"`.
  - Extracts `car_name` from the first two words of `name` (e.g., `"Maruti Swift"`), then filters to `car_name` values appearing at least 5 times (`132` unique models, `6,757` cleaned rows).
- **Preprocessing & Training:**
  - `80/20` train-test split (`5,405` train rows, `1,352` test rows, `random_state=42`).
  - Target transformation: `y = np.log(selling_price)`.
  - `ColumnTransformer`: `StandardScaler` on `["year", "km_driven"]` and `OneHotEncoder(handle_unknown="ignore")` on `["car_name", "fuel", "seller_type", "transmission", "owner"]`.
  - Trains `LinearRegression()` and `Lasso(alpha=0.0005, max_iter=20000)`.
- **Evaluation & Export:**
  - Predictions are converted back to rupees via `np.exp(...)` before computing **MSE** and **R²**.
  - Selects the model with higher R² (`Linear Regression` with `R² = 0.9100`, `MSE = 13,266,236,376.84`).
  - Saves `ml/car_price_model.joblib` and writes `src/lib/model.json`.

### 2. Prediction & Parity Layer (`src/lib/`)

- `src/lib/model.json`: Single source of truth for model weights (`intercept`, `numeric`, `categorical`), dropdown options, dataset row counts, model comparison metrics, year bounds (`1991`–`2020`), and `8` reference test samples from `X_test`.
- `src/lib/predict.ts`: Implements `predictPrice(input: CarInput)`:
  $$\log(\text{price}) = \text{intercept} + \sum_{i \in \{\text{year}, \text{km\_driven}\}} w_i \cdot \frac{x_i - \mu_i}{\sigma_i} + \sum_{c \in \text{categorical}} w_{c, \text{value}}$$
  $$\text{price} = \exp(\log(\text{price}))$$
- `src/test/predict.test.ts`: Automated Vitest check asserting that `predictPrice()` matches all `8` Python test predictions in `model.json` within `1e-6` relative error.

### 3. Frontend & SSR Layer (`src/`)

- **Routing (`src/routes/`):**
  - `__root.tsx`: Document shell, metadata, stylesheet link, TanStack Query provider, 404/error boundaries.
  - `index.tsx` (`/`): Project overview, cleaned row count, active model name, and navigation buttons.
  - `predict.tsx` (`/predict`): Controlled form with validation for all 7 inputs and live rupee prediction card.
  - `evaluation.tsx` (`/evaluation`): Comparison table of Linear Regression vs. Lasso Regression (MSE, R², selected badge) and dataset split summary cards.
- **SSR & Middleware (`src/server.ts`, `src/start.ts`):**
  - Configured via `vite.config.ts` (`@lovable.dev/vite-tanstack-config` + Nitro).
  - `src/start.ts` installs error-handling and CSRF middleware (`createCsrfMiddleware`).
  - `src/server.ts` wraps `@tanstack/react-start/server-entry` and normalizes SSR 500 errors with `renderErrorPage()`.
