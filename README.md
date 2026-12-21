# Used Car Price Prediction

College mini project. A website that estimates the selling price of a used car
in India using a machine learning model trained on the Kaggle CarDekho dataset
(`Car details v3.csv`).

## Project structure

| Path | What it is |
| --- | --- |
| `ml/Car details v3.csv` | The dataset |
| `ml/train_model.py` | Cleans the data, trains Linear and Lasso Regression, compares them, saves the best |
| `ml/car_price_model.joblib` | The saved model (Joblib) |
| `src/lib/model.json` | The trained model's numbers and scores, written by the training script |
| `src/lib/predict.ts` | Uses those numbers to calculate the price on the website |
| `src/routes/` | The pages: Home, Predict, Model Evaluation |

## How it works

1. `train_model.py` cleans the dataset (removes empty and duplicate rows, builds
   the car name from brand + model, drops very rare cars).
2. It splits the data 80:20 and trains Linear Regression and Lasso Regression
   on `log(selling_price)`.
3. It calculates MSE and R² on the test data (in rupees), picks the model with
   the higher R², saves it with Joblib and writes `src/lib/model.json`.
4. The website reads `model.json`, so every price and score shown comes from
   the trained model.

## Setup

Train the model (optional, the trained files are already included):

```bash
pip install pandas numpy scikit-learn joblib
python ml/train_model.py
```

Run the website:

```bash
bun install
bun run dev
```

Run the tests:

```bash
bunx vitest run
```
