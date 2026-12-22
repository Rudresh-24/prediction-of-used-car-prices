# Local Installation & Setup Guide

Follow these steps to set up, test, and run the **Used Car Price Prediction** project on your local machine.

## 1. Prerequisites

Ensure the following tools are installed:

- **Git** — [git-scm.com](https://git-scm.com/)
- **Node.js (v20+ recommended; tested with v22)** & **npm** — [nodejs.org](https://nodejs.org/)
- **Bun (recommended for this repo since `bun.lock` is included)** — [bun.sh](https://bun.sh/) (optional; `npm` also works)
- **Python 3.10+** — [python.org](https://www.python.org/) (only required if you want to retrain the ML model)

## 2. Clone the Repository

```bash
git clone https://github.com/Rudresh-24/prediction-of-used-car-prices.git
cd prediction-of-used-car-prices
```

## 3. Run the Web Application

Because the pre-trained model weights (`src/lib/model.json`) and saved scikit-learn pipeline (`ml/car_price_model.joblib`) are already included in the repository, you can launch the website immediately after installing JavaScript dependencies.

### Using Bun (Recommended)

```bash
bun install
bun run dev
```

### Using npm (Alternative)

```bash
npm install
npm run dev
```

Once Vite starts, open the local URL printed in your terminal (typically `http://localhost:3000`, or `http://localhost:5173` if Vite selects its fallback port).

### Available Frontend Scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` / `npm run dev` | Start the Vite + TanStack Start development server |
| `bun run build` / `npm run build` | Build the production bundle |
| `bun run preview` / `npm run preview` | Preview the production build locally |
| `bun run test` / `npm run test` | Run Vitest unit tests (`predict.test.ts`, `app-routing.test.tsx`) |
| `bun run lint` / `npm run lint` | Run ESLint across TypeScript/TSX files |
| `bun run format` / `npm run format` | Format files with Prettier |

## 4. Retrain the Machine Learning Model (Optional)

If you modify `ml/train_model.py` or update `ml/Car details v3.csv`, set up a Python virtual environment and rerun training:

### Create and Activate a Virtual Environment

**Windows (PowerShell):**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

> If PowerShell blocks script execution, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once, or activate with `.\.venv\Scripts\activate.bat` in Command Prompt.

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### Install Python Dependencies & Train

```bash
pip install -r ml/requirements.txt
python ml/train_model.py
```

This script reads `ml/Car details v3.csv`, prints MSE and R² for both Linear Regression and Lasso Regression, writes `ml/car_price_model.joblib`, and updates `src/lib/model.json`.

After retraining, re-run the test suite to verify Python/TypeScript prediction parity:

```bash
bun run test
```
