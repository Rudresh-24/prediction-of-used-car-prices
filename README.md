# Used Car Price Prediction

A full-stack machine learning web application that estimates the resale price (in Indian Rupees) of a used car in India using regression models trained on the Kaggle CarDekho dataset.

> **Documentation Index:**
> - [Project Architecture](docs/project-architecture.md)
> - [Installation & Setup Guide](docs/installation-guide.md)
> - [Deployment Guide](docs/deployment-guide.md)
> - [ML Pipeline README](ml/README.md)
> - [Web App README](src/README.md)

---

## A. Project Overview

**Used Car Price Prediction** is a college mini project and practical machine learning web application built with **Python (scikit-learn)** and **TanStack Start (React + TypeScript)**.

- **What it does:** Users enter 7 details about a used car (brand & model, manufacturing year, kilometres driven, fuel type, seller type, transmission, and previous owners) and immediately receive an estimated selling price in Indian Rupees (`₹`), along with a dedicated Model Evaluation page comparing the trained models.
- **Why it was developed:** Estimating fair resale value in the Indian used-car market is difficult because prices depend on multiple interacting attributes such as vehicle age, mileage, fuel type, and brand demand. This project demonstrates an end-to-end supervised regression workflow connected cleanly to an interactive web interface.
- **Real-world use case:** Individual buyers, sellers, and used-car dealers can use it as a quick baseline valuation tool before negotiating or listing a vehicle.
- **Main objectives:**
  1. Clean and preprocess real-world used-car listing data (`Car details v3.csv`).
  2. Train and compare **Linear Regression** and **Lasso Regression** models using **MSE** and **R²**.
  3. Automatically select the better-performing model and export its weights for instant web predictions.
  4. Present a clean, responsive, beginner-friendly web application with verifiable Python-to-TypeScript prediction parity.

---

## B. Features

Implemented features in the current codebase:

- **Car Information Input Form (`/predict`):** Collects car name (`132` supported models), manufacturing year (`1991`–`2020`), kilometres driven (`0`–`10,00,000`), fuel type, seller type, transmission, and previous owner count with client-side validation.
- **Instant Car Price Prediction:** Computes the estimated resale price in Indian Rupees formatted with the Indian numbering system (e.g., `₹4,50,000`) and displays the active model name.
- **Linear Regression & Lasso Regression Training (`ml/train_model.py`):** Trains both regression models on log-transformed selling prices using a scikit-learn `Pipeline`.
- **Automatic Model Comparison & Selection:** Evaluates both models on the 20% test set using **Mean Squared Error (MSE)** and **R² Score**, picks the model with the higher R² score (`Linear Regression`), saves it to `ml/car_price_model.joblib`, and exports its parameters to `src/lib/model.json`.
- **Model Evaluation Dashboard (`/evaluation`):** Displays the live comparison table (MSE, R², and Selected badge) alongside raw, cleaned, training, and testing row counts.
- **Multi-Page Web Interface (`/` Home, `/predict`, `/evaluation`):** Built with TanStack Start file-based routing, React 19, Tailwind CSS v4, and shadcn/ui components.
- **Automated Parity Tests (`src/test/`):** Vitest tests verify route matching and confirm TypeScript predictions match Python scikit-learn outputs within `1e-6` relative tolerance.

---

## C. Technologies Used

### Machine Learning (Offline Training Pipeline)

| Technology | Purpose |
| --- | --- |
| **Python 3** | Runs the data cleaning, model training, evaluation, and JSON export script (`ml/train_model.py`). |
| **Pandas** | Loads `Car details v3.csv`, drops missing/duplicate rows, extracts `car_name`, and filters categories. |
| **NumPy** | Performs `log(selling_price)` transformation for training and `exp()` conversion back to rupees. |
| **Scikit-learn** | Builds the `ColumnTransformer` (`StandardScaler`, `OneHotEncoder`), `Pipeline`, `LinearRegression`, `Lasso`, `train_test_split`, `mean_squared_error`, and `r2_score`. |
| **Joblib** | Serializes and saves the winning scikit-learn pipeline to `ml/car_price_model.joblib`. |

### Web Application (Frontend & SSR)

| Technology | Purpose |
| --- | --- |
| **TypeScript** | Provides type-safe prediction math (`src/lib/predict.ts`) and React UI components. |
| **React 19** | Builds the interactive UI for the Home, Predict, and Model Evaluation pages. |
| **TanStack Start & TanStack Router** | Provides file-based routing (`src/routes/`), SSR entry (`src/server.ts`), and request/CSRF middleware (`src/start.ts`). |
| **Vite** | Bundles the client and SSR builds using `@lovable.dev/vite-tanstack-config` and Nitro. |
| **Tailwind CSS v4** | Utility-first styling with design tokens defined in `src/styles.css`. |
| **shadcn/ui & Radix UI** | Accessible UI primitives (`Button`, `Input`, `Label`, `Select`, `Table`) in `src/components/ui/`. |
| **Lucide React** | Icon library included with the UI kit. |
| **Vitest & Testing Library** | Automated unit testing for route matching and Python-to-TypeScript prediction parity. |
| **ESLint & Prettier** | Code linting and consistent formatting. |
| **Bun / npm** | JavaScript package management and script execution (`bun.lock` is committed). |

> **Architecture Note:** There is **no Flask or FastAPI backend server** in the current project. Instead, `ml/train_model.py` exports the trained linear coefficients and scaler parameters into `src/lib/model.json`, and `src/lib/predict.ts` runs the exact same formula directly inside the web application. See [Project Architecture](docs/project-architecture.md) for details.

---

## D. Dataset Information

- **Dataset Name:** Car details v3 (`ml/Car details v3.csv`)
- **Source:** [Kaggle — Vehicle Dataset from CarDekho](https://www.kaggle.com/datasets/nehalbirla/vehicle-dataset-from-cardekho)
- **Raw Dimensions:** `8,128` rows and `13` columns

### Dataset Columns

| Column | Used in Model? | Meaning |
| --- | --- | --- |
| `name` | Yes (transformed to `car_name`) | Full listing title (e.g., `"Maruti Swift Dzire VDI"`). |
| `year` | Yes (numeric feature) | Manufacturing year of the vehicle (`1991`–`2020`). |
| `selling_price` | **Target variable** | Selling price in Indian Rupees (`₹`). |
| `km_driven` | Yes (numeric feature) | Total distance driven in kilometres. |
| `fuel` | Yes (categorical feature) | Fuel type (`Diesel`, `Petrol`, `CNG`, `LPG`). |
| `seller_type` | Yes (categorical feature) | Seller category (`Individual`, `Dealer`, `Trustmark Dealer`). |
| `transmission` | Yes (categorical feature) | Gearbox type (`Manual`, `Automatic`). |
| `owner` | Yes (categorical feature) | Ownership history (`First Owner`, `Second Owner`, `Third Owner`, `Fourth & Above Owner`; `"Test Drive Car"` excluded). |
| `mileage` | No | Fuel efficiency string (dropped before training; 221 missing values in raw CSV). |
| `engine` | No | Engine displacement (dropped before training; 221 missing values). |
| `max_power` | No | Maximum power output (dropped before training; 215 missing values). |
| `torque` | No | Engine torque specification (dropped before training; 222 missing values). |
| `seats` | No | Number of seats (dropped before training; 221 missing values). |

### Data Cleaning & Preprocessing (Exact Steps in `ml/train_model.py`)

1. **Column selection:** Keeps only the 8 columns needed by the form and target (`name`, `year`, `selling_price`, `km_driven`, `fuel`, `seller_type`, `transmission`, `owner`).
2. **Missing values & duplicates:** Calls `df.dropna().drop_duplicates()` (the 8 retained columns have 0 nulls in the raw file, and duplicate listings are removed).
3. **Outlier owner removal:** Drops rows where `owner == "Test Drive Car"` (5 rows in the raw dataset).
4. **Car name normalization:** Extracts the first two words of `name` (`"brand model"`, e.g., `"Maruti Swift"`) into `car_name`, then drops `name`.
5. **Minimum frequency filter:** Keeps only `car_name` values with at least `5` rows so the regression model has enough examples per model (`132` unique car names, leaving **`6,757` cleaned rows**).
6. **Target transformation:** Applies `np.log(df["selling_price"])` because car prices are heavily right-skewed.
7. **Train-test split:** Splits `80%` training (`5,405` rows) and `20%` testing (`1,352` rows) with `random_state=42`.
8. **Feature scaling & encoding:** Uses scikit-learn `ColumnTransformer`:
   - `StandardScaler()` on numeric features (`year`, `km_driven`).
   - `OneHotEncoder(handle_unknown="ignore")` on categorical features (`car_name`, `fuel`, `seller_type`, `transmission`, `owner`).

---

## E. Machine Learning Workflow

The complete pipeline implemented across `ml/train_model.py` and `src/lib/predict.ts`:

1. **Dataset collection:** Load `ml/Car details v3.csv` (`8,128` rows).
2. **Data exploration:** Inspect columns, price skewness, ownership categories, and car model frequency counts.
3. **Data cleaning:** Drop missing rows, duplicate listings, and `"Test Drive Car"` rows.
4. **Feature selection:** Retain `year`, `km_driven`, `car_name` (brand + model), `fuel`, `seller_type`, `transmission`, and `owner` as inputs, and `selling_price` as target.
5. **Data preprocessing:** Apply `StandardScaler` to numerical columns and `OneHotEncoder(handle_unknown="ignore")` to categorical columns inside a scikit-learn `Pipeline`.
6. **Train-test splitting:** Split data `80:20` (`5,405` training rows / `1,352` test rows) with `random_state=42` on `log(selling_price)`.
7. **Linear Regression training:** Fit standard Ordinary Least Squares (`LinearRegression()`).
8. **Lasso Regression training:** Fit regularized linear regression (`Lasso(alpha=0.0005, max_iter=20000)`).
9. **Model evaluation:** Convert test predictions back to rupees (`np.exp(pipe.predict(X_test))`) and compute **MSE** and **R²** against actual test prices.
10. **Model saving:** Pick the model with the higher R² score (`Linear Regression`), save the scikit-learn pipeline to `ml/car_price_model.joblib`, and export its intercept, scalers, coefficients, metrics, and 8 test samples to `src/lib/model.json`.
11. **Loading trained models:** The web app imports `src/lib/model.json` at build/runtime via `src/lib/predict.ts` (and `ml/car_price_model.joblib` can be loaded in Python with `joblib.load()`).
12. **Making predictions:** `predictPrice()` standardizes `year` and `km_driven`, sums the intercept and matching categorical weights, and returns `Math.exp(logPrice)`.

### Beginner-Friendly Explanation of the Two Models

- **Linear Regression:** Fits a straight-line (linear) weighted sum of all input features to minimize the squared prediction error. Each feature (such as manufacturing year or car brand) receives a positive or negative weight showing how much it increases or decreases the log-price.
- **Lasso Regression (L1 Regularization):** Similar to Linear Regression, except it adds an `alpha` penalty (`alpha=0.0005`) proportional to the sum of the absolute values of the weights. This shrinks less-useful feature weights toward zero to prevent overfitting, though on this cleaned dataset standard Linear Regression achieved better accuracy.

---

## F. Model Evaluation

Both models are evaluated on the `1,352` unseen test rows after converting `log(price)` back to actual Indian Rupees:

- **Mean Squared Error (MSE):** Measures the average squared difference between the actual selling price and predicted selling price (in $\text{rupees}^2$). **Lower is better** because smaller errors produce smaller squared residuals.
- **R² Score (Coefficient of Determination):** Measures how much of the variance in actual car prices is explained by the model (`1.0` = perfect fit). **Higher is better**.

### Actual Recorded Results (from `src/lib/model.json`)

| Model | MSE (in $\text{INR}^2$) | R² Score | Status |
| --- | ---: | ---: | --- |
| **Linear Regression** | `13,266,236,376.84` | **`0.9100`** (`0.909973`) | **Selected** |
| **Lasso Regression** (`alpha=0.0005`) | `21,036,982,898.19` | `0.8572` (`0.857239`) | Compared |

**Comparison Summary:** Linear Regression achieved both a **lower MSE** and a **higher R² score** (`0.9100` vs. `0.8572`), explaining ~91% of the variance in test-set car prices, so `train_model.py` automatically selected Linear Regression for predictions.

---

## G. Project Folder Structure

```text
prediction-of-used-car-prices/
├── .lovable/                   # Lovable project metadata (do not remove)
│   └── project.json
├── docs/                       # Detailed project documentation
│   ├── deployment-guide.md     # Vercel, Render, and Nitro deployment steps
│   ├── installation-guide.md   # Detailed local setup for Python & Node/Bun
│   └── project-architecture.md # Data flow, ML bridge, and app architecture
├── ml/                         # Python ML pipeline, dataset, and saved model
│   ├── Car details v3.csv      # Raw Kaggle CarDekho dataset (8,128 rows)
│   ├── README.md               # ML-specific documentation
│   ├── car_price_model.joblib  # Saved winning scikit-learn Pipeline
│   ├── requirements.txt        # Python dependencies (pandas, numpy, scikit-learn, joblib)
│   └── train_model.py          # Data cleaning, training, evaluation, and JSON export
├── public/                     # Static assets served at site root
│   ├── favicon.ico
│   └── robots.txt
├── src/                        # TanStack Start + React + TypeScript web application
│   ├── components/
│   │   ├── SiteLayout.tsx      # Shared header, navigation, and footer
│   │   └── ui/                 # shadcn/ui + Radix UI components
│   ├── hooks/
│   │   └── use-mobile.tsx      # Responsive viewport hook
│   ├── lib/
│   │   ├── error-capture.ts    # SSR error capture utility
│   │   ├── error-page.ts       # Fallback 500 HTML page renderer
│   │   ├── lovable-error-reporting.ts
│   │   ├── model.json          # Exported weights & metrics (generated by train_model.py)
│   │   ├── predict.ts          # TypeScript inference & INR formatting
│   │   └── utils.ts            # Tailwind class-merging helper (cn)
│   ├── routes/
│   │   ├── README.md           # TanStack Start file-based routing rules
│   │   ├── __root.tsx          # Root HTML shell, metadata, and error boundaries
│   │   ├── evaluation.tsx      # /evaluation — MSE, R², and dataset split stats
│   │   ├── index.tsx           # / — Landing page and workflow overview
│   │   └── predict.tsx         # /predict — Car details form and price output
│   ├── test/
│   │   ├── app-routing.test.tsx# Router matching test
│   │   ├── predict.test.ts     # Python vs. TypeScript prediction parity test
│   │   └── setup.ts            # Vitest jsdom setup
│   ├── README.md               # Frontend/SSR-specific documentation
│   ├── routeTree.gen.ts        # Auto-generated TanStack route tree (do not edit)
│   ├── router.tsx              # TanStack Router factory
│   ├── server.ts               # TanStack Start SSR server entry
│   ├── start.ts                # TanStack Start CSRF & error middleware
│   └── styles.css              # Tailwind CSS v4 entry and theme variables
├── .gitignore                  # Ignores node_modules, build artifacts, .env, Python venv/cache
├── .prettierignore             # Prettier exclusions
├── .prettierrc                 # Prettier formatting rules
├── AGENTS.md                   # Repository and Lovable sync conventions
├── bun.lock                    # Locked JavaScript dependency tree
├── bunfig.toml                 # Bun configuration
├── components.json             # shadcn/ui configuration
├── eslint.config.js            # ESLint configuration
├── package.json                # Node/Bun scripts and dependencies
├── README.md                   # Main project documentation (this file)
├── tsconfig.json               # TypeScript compiler configuration
├── vite.config.ts              # Vite + TanStack Start + Nitro configuration
└── vitest.config.ts            # Vitest test runner configuration
```

---

## H. Installation and Setup

For full OS-specific notes, see [docs/installation-guide.md](docs/installation-guide.md).

### 1. Prerequisites

- **Git**
- **Node.js** (v20+ recommended) and **npm**, or **Bun** (recommended since `bun.lock` is provided)
- **Python 3.10+** (only needed if retraining the ML model)

### 2. Clone the Repository

```bash
git clone https://github.com/Rudresh-24/prediction-of-used-car-prices.git
cd prediction-of-used-car-prices
```

### 3. Install Frontend Dependencies & Start the Web App

Pre-trained model artifacts (`ml/car_price_model.joblib` and `src/lib/model.json`) are already committed, so you can run the website immediately:

```bash
# Using Bun (recommended)
bun install
bun run dev

# Or using npm
npm install
npm run dev
```

Open the local URL printed by Vite in your browser (typically `http://localhost:3000`, or `http://localhost:5173`).

### 4. Retrain the ML Model (Optional)

Ensure `ml/Car details v3.csv` is present in `ml/`, then create a Python virtual environment and run `ml/train_model.py`:

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate

pip install -r ml/requirements.txt
python ml/train_model.py
```

### 5. Run Tests & Checks

```bash
bun run test    # or: npm run test
bun run lint    # or: npm run lint
bun run build   # or: npm run build
```

---

## I. How to Use the Application

1. **Open the website:** Navigate to `/` in your browser (`http://localhost:3000`). Review the project summary and active model name (`Linear Regression`).
2. **Navigate to Predict:** Click **Predict Car Price** (or **Predict** in the header) to open `/predict`.
3. **Enter car information:**
   - Select **Car name** (e.g., `Honda City`)
   - Enter **Manufacturing year** (between `1991` and `2020`, e.g., `2015`)
   - Enter **Kilometres driven** (between `0` and `10,00,000`, e.g., `22000`)
   - Select **Fuel type** (e.g., `Petrol`)
   - Select **Seller type** (e.g., `Individual`)
   - Select **Transmission** (e.g., `Manual`)
   - Select **Number of previous owners** (e.g., `First Owner`)
4. **Submit the form:** Click **Predict Price**.
5. **Validate and compute:** The form validates all inputs in `src/routes/predict.tsx`, passes the structured `CarInput` object to `predictPrice()` in `src/lib/predict.ts`, and reads the trained parameters from `src/lib/model.json`.
6. **View the estimated price:** The **Prediction Result** panel immediately displays the estimated resale price in Indian Rupees (e.g., `₹5,75,791` for the sample above) along with the model used (`Linear Regression`).
7. **Inspect model performance:** Click **Model Evaluation** (`/evaluation`) in the header to view the MSE, R² score, selected model badge, and dataset row counts.

---

## J. API & Prediction Interface Documentation

### Important Note on Backend Endpoints

The current project **does not expose REST API endpoints** (such as `/api/predict` or a Flask/FastAPI backend). Page routes (`/`, `/predict`, `/evaluation`) are served by TanStack Start (`src/server.ts`), while price prediction is executed directly via the typed TypeScript function `predictPrice(input: CarInput)` in `src/lib/predict.ts` using weights exported to `src/lib/model.json`.

### Prediction Function Contract (`src/lib/predict.ts`)

- **Function:** `predictPrice(input: CarInput): number`
- **Purpose:** Computes the predicted resale price in Indian Rupees from the trained Linear Regression parameters in `src/lib/model.json`.

#### Required Input Fields (`CarInput`)

| Field | Type | Validation / Allowed Values |
| --- | --- | --- |
| `car_name` | `string` | One of `132` brand+model keys in `model.json` (e.g., `"Honda City"`, `"Maruti Swift"`). |
| `year` | `number` | Integer from `1991` to `2020`. |
| `km_driven` | `number` | Finite number from `0` to `1000000`. |
| `fuel` | `string` | `"CNG"`, `"Diesel"`, `"LPG"`, or `"Petrol"`. |
| `seller_type` | `string` | `"Dealer"`, `"Individual"`, or `"Trustmark Dealer"`. |
| `transmission` | `string` | `"Automatic"` or `"Manual"`. |
| `owner` | `string` | `"First Owner"`, `"Second Owner"`, `"Third Owner"`, or `"Fourth & Above Owner"`. |

#### Example Input (from `src/lib/model.json` test samples)

```json
{
  "year": 2015,
  "km_driven": 22000,
  "car_name": "Honda City",
  "fuel": "Petrol",
  "seller_type": "Individual",
  "transmission": "Manual",
  "owner": "First Owner"
}
```

#### Example Output

- Raw numeric return value from `predictPrice(input)`: `575791.2139516476`
- Formatted display output from `formatRupees(price)`: `"₹5,75,791"`

#### Validation Errors (in `/predict` UI)

| Condition | Message Displayed |
| --- | --- |
| Missing dropdown selection | `"Please choose: <field label>."` |
| Invalid or out-of-range year | `"Manufacturing year must be between 1991 and 2020."` |
| Invalid or out-of-range kilometres | `"Kilometres driven must be between 0 and 10,00,000."` |

---

## K. Deployment Guide

See [docs/deployment-guide.md](docs/deployment-guide.md) for complete step-by-step instructions. Summary:

- **Frontend / Web App on Vercel:**
  1. Push your code to GitHub and import the repository in Vercel.
  2. Set **Root Directory** to `.`, **Build Command** to `bun run build` (or `npm run build`), and verify **Output Directory** (`.output/public` or Nitro's Vercel preset if deploying SSR).
  3. Add environment variables if needed (none required currently), then click **Deploy** to get your public URL.
- **Backend / Web Service on Render:**
  - Because the current app has no Python web server, you can either host the built Node/Nitro server on Render (`npm install && npm run build`) OR, if you add a Flask/FastAPI wrapper around `ml/car_price_model.joblib` in the future, deploy it as a Python Web Service (`pip install -r requirements.txt`, `gunicorn app:app` / `uvicorn app:app --host 0.0.0.0 --port $PORT`), enable CORS for your Vercel origin, and set `VITE_API_URL` in Vercel.
- **Automatic Deployments:** Pushing to `main` on GitHub automatically triggers new deployments on connected platforms (Vercel, Render, and Lovable).
- **Free-Tier Limitations:** Render's free Web Service sleeps after ~15 minutes of inactivity (causing 30–60s cold starts), while Vercel Hobby has serverless bandwidth/execution limits. The current `model.json` architecture avoids backend cold starts altogether.

---

## L. Git and GitHub Workflow

### Initial Setup & Pushing Changes

```bash
# Check status and modified files
git status

# Stage changes
git add .

# Commit with a clear message
git commit -m "Describe your change clearly"

# Push to GitHub
git push origin main
```

### Pulling Updates & Publishing

```bash
# Pull latest changes from remote before starting work
git pull origin main

# If publishing a new repository for the first time:
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Managing `.gitignore` & Protecting Secrets

- `.gitignore` excludes `node_modules`, `dist`, `.output`, `.vinxi`, `.nitro`, `.env`, `.env.*` (except `!.env.example`), `.venv/`, `venv/`, `__pycache__/`, and editor files.
- **Never commit** `.env` files, API keys, database credentials, virtual environments, or `node_modules`.
- **Lovable sync note:** This repo is connected to Lovable (`AGENTS.md`); avoid force-pushing or rewriting published commit history on `main`.

---

## M. Troubleshooting

| Issue | Likely Cause & Solution |
| --- | --- |
| **Python dependency error (`No module named 'pandas'` / `'sklearn'`)** | Activate your virtual environment and run `pip install -r ml/requirements.txt`. |
| **Dataset not found (`FileNotFoundError: Car details v3.csv`)** | Ensure `Car details v3.csv` is saved inside the `ml/` directory with the exact filename (`ml/Car details v3.csv`), and run `python ml/train_model.py` from the repo root. |
| **Model file not found (`model.json` or `car_price_model.joblib` missing)** | Run `python ml/train_model.py` to regenerate both `ml/car_price_model.joblib` and `src/lib/model.json`. |
| **Frontend dependency errors (`bun` not found or `npm` install issues)** | Use `npm install` if Bun is not installed, or install Bun from `https://bun.sh`. On Windows PowerShell, if `npm.ps1` is blocked by execution policy, use `npm.cmd` or Command Prompt. |
| **Port already in use (`3000` or `5173`)** | Close the other dev server using that port, or pass a different port (e.g., `npx vite dev --port 3001`). |
| **CORS errors (when adding an external Python API)** | Ensure your Flask (`flask-cors`) or FastAPI (`CORSMiddleware`) backend explicitly allows your frontend origin (`http://localhost:3000` and your Vercel URL). |
| **API connection failures (when adding a separate backend)** | Verify the backend is running, check `VITE_API_URL` in Vercel/local `.env`, and remember Render free-tier services take 30–60s to wake up from sleep. |
| **Deployment build failures** | Run `bun run build` (or `npm run build`) and `bun run lint` locally first to catch TypeScript, import, or Vite/Nitro errors before pushing. |
| **Incorrect environment variables** | Client-side Vite variables must start with `VITE_` (e.g., `VITE_API_URL`) and be configured in your hosting dashboard before building. |

---

## N. Future Improvements

Possible enhancements that can be built on top of the existing project (not currently implemented):

- **Additional regression algorithms:** Benchmark Ridge Regression, Random Forest, Gradient Boosting, or XGBoost against Linear and Lasso Regression.
- **Richer feature engineering:** Clean and include the unused dataset columns (`mileage`, `engine`, `max_power`, `seats`) and extract brand vs. model separately.
- **Hyperparameter tuning & cross-validation:** Use `GridSearchCV` or `KFold` cross-validation instead of a single train-test split and fixed `Lasso(alpha=0.0005)`.
- **Interactive visualizations:** Add residual plots, actual-vs-predicted scatter charts, or feature-weight bar charts on `/evaluation` using the installed `recharts` library.
- **Prediction history:** Save recent estimates in `localStorage` or a database so users can compare multiple cars side by side.
- **Optional REST API & monitoring:** Expose `ml/car_price_model.joblib` via FastAPI/Flask with request logging if server-side inference or larger tree models are adopted later.

---

## O. Limitations and Disclaimer

- The predicted price is an **estimate** based on historical used-car listings from Kaggle (`Car details v3.csv`, covering years `1991`–`2020` in the Indian market).
- It is **not a guaranteed real-world selling or buying price**. Actual market prices depend on factors not present in the model, including physical condition, accident history, service records, insurance status, city/regional demand, and current inflation.
- Car models with fewer than `5` occurrences in the cleaned dataset and `"Test Drive Car"` listings were excluded during training; unsupported car names fall back to a `0` category weight in `predictPrice()`.

---

## P. Author and License

- **Author:** `[Your Name]` (GitHub: [`Rudresh-24`](https://github.com/Rudresh-24)) — *replace placeholder with your full name and contact links if desired.*
- **License:** No `LICENSE` file is currently selected or included in this repository. Add a `LICENSE` file (such as MIT or Apache-2.0) if you wish to grant open-source reuse rights.
