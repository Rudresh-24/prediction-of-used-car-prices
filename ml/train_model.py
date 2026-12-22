"""
Used Car Price Prediction - model training script.

Dataset: Kaggle CarDekho ("Car details v3.csv")

Pipeline overview:
1. Load raw listings and keep the columns used by the web prediction form.
2. Clean rows (drop missing values, duplicates, "Test Drive Car", and rare car models).
3. Split into 80% training and 20% test sets using log-transformed selling prices.
4. Train Linear Regression and Lasso Regression pipelines (StandardScaler + OneHotEncoder).
5. Evaluate both models on the test set in Indian Rupees (MSE and R2).
6. Select the model with the higher R2 score, save it to `ml/car_price_model.joblib`,
   and export its learned weights to `src/lib/model.json` for the web app.

Run:
    python ml/train_model.py

Requirements:
    pandas, numpy, scikit-learn, joblib (see ml/requirements.txt)
"""
import json
import os

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import Lasso, LinearRegression
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

HERE = os.path.dirname(os.path.abspath(__file__))
NUMERIC = ["year", "km_driven"]
CATEGORICAL = ["car_name", "fuel", "seller_type", "transmission", "owner"]

# ---------------------------------------------------------------- 1. Load
df = pd.read_csv(os.path.join(HERE, "Car details v3.csv"))
rows_raw = len(df)

# ---------------------------------------------------------------- 2. Clean
# Keep only the columns used by the prediction form.
df = df[["name", "year", "selling_price", "km_driven", "fuel",
         "seller_type", "transmission", "owner"]]
df = df.dropna().drop_duplicates()

# "Test Drive Car" has only a handful of rows and is not a real owner count.
df = df[df["owner"] != "Test Drive Car"]

# Car name = brand + model (first two words), e.g. "Maruti Swift".
df["car_name"] = df["name"].str.split().str[:2].str.join(" ")
df = df.drop(columns=["name"])

# Keep car names that appear at least 5 times so the model can learn them.
counts = df["car_name"].value_counts()
df = df[df["car_name"].isin(counts[counts >= 5].index)]
rows_clean = len(df)

# ---------------------------------------------------------------- 3. Split
X = df[NUMERIC + CATEGORICAL]
# Car prices are heavily skewed, so the models learn log(price).
# Predictions are converted back to rupees before scoring.
y = np.log(df["selling_price"])

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)


def build(model):
    """Build a preprocessing + regression pipeline for numeric and categorical features.

    Numeric columns (`year`, `km_driven`) are standardized to zero mean and unit
    variance, while categorical columns are one-hot encoded (ignoring unseen labels).
    """
    pre = ColumnTransformer([
        ("num", StandardScaler(), NUMERIC),
        ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL),
    ])
    return Pipeline([("pre", pre), ("model", model)])


models = {
    "Linear Regression": build(LinearRegression()),
    "Lasso Regression": build(Lasso(alpha=0.0005, max_iter=20000)),
}

# ---------------------------------------------------------------- 4. Train + evaluate
results = []
for name, pipe in models.items():
    pipe.fit(X_train, y_train)
    pred_price = np.exp(pipe.predict(X_test))
    true_price = np.exp(y_test)
    results.append({
        "model": name,
        "mse": float(mean_squared_error(true_price, pred_price)),
        "r2": float(r2_score(true_price, pred_price)),
    })
    print(f"{name:18s}  MSE = {results[-1]['mse']:.2f}   R2 = {results[-1]['r2']:.4f}")

# ---------------------------------------------------------------- 5. Pick the better model
best = max(results, key=lambda r: r["r2"])
best_pipe = models[best["model"]]
print("Selected model:", best["model"])

# ---------------------------------------------------------------- 6. Save
joblib.dump(best_pipe, os.path.join(HERE, "car_price_model.joblib"))

# Export the trained numbers so the website can run the same formula.
pre = best_pipe.named_steps["pre"]
reg = best_pipe.named_steps["model"]
scaler = pre.named_transformers_["num"]
encoder = pre.named_transformers_["cat"]
coef = reg.coef_

export = {
    "selectedModel": best["model"],
    "results": results,
    "dataset": {"rowsRaw": rows_raw, "rowsClean": rows_clean,
                "trainRows": len(X_train), "testRows": len(X_test)},
    "intercept": float(reg.intercept_),
    "numeric": {
        col: {"mean": float(scaler.mean_[i]), "scale": float(scaler.scale_[i]),
              "coef": float(coef[i])}
        for i, col in enumerate(NUMERIC)
    },
    "categorical": {},
    "ranges": {"yearMin": int(df["year"].min()), "yearMax": int(df["year"].max())},
}
pos = len(NUMERIC)
for col, cats in zip(CATEGORICAL, encoder.categories_):
    export["categorical"][col] = {str(c): float(coef[pos + j]) for j, c in enumerate(cats)}
    pos += len(cats)

# A few real predictions, used by the website's automatic test.
sample = X_test.head(8)
export["samples"] = [
    {"input": {k: (v.item() if hasattr(v, "item") else v) for k, v in row.items()},
     "price": float(p)}
    for row, p in zip(sample.to_dict("records"), np.exp(best_pipe.predict(sample)))
]

out = os.path.join(HERE, "..", "src", "lib", "model.json")
with open(out, "w") as f:
    json.dump(export, f, indent=1)
print("Saved car_price_model.joblib and src/lib/model.json")
