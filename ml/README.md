# Machine Learning Pipeline (`ml/`)

This directory contains the dataset, training script, Python dependency list, and saved scikit-learn model for the Used Car Price Prediction project.

## Files in This Folder

| File | Purpose |
| --- | --- |
| `Car details v3.csv` | Raw Kaggle CarDekho used-car listings dataset (`8,128` rows, `13` columns) |
| `train_model.py` | Cleans the dataset, trains Linear & Lasso Regression, evaluates MSE and R², saves the winning model, and exports parameters to `../src/lib/model.json` |
| `car_price_model.joblib` | Serialized winning scikit-learn `Pipeline` (`ColumnTransformer` + `LinearRegression`) |
| `requirements.txt` | Python packages required to run `train_model.py` |

## Dataset Summary

- **Source:** [Kaggle Vehicle Dataset from CarDekho (`Car details v3.csv`)](https://www.kaggle.com/datasets/nehalbirla/vehicle-dataset-from-cardekho)
- **Raw rows:** `8,128`
- **Cleaned rows:** `6,757` (`5,405` training / `1,352` test with an 80/20 split, `random_state=42`)
- **Features used:**
  - Numeric (`StandardScaler`): `year` (`1991`–`2020`), `km_driven`
  - Categorical (`OneHotEncoder(handle_unknown="ignore")`): `car_name` (`132` brand+model pairs), `fuel`, `seller_type`, `transmission`, `owner`
- **Target:** `selling_price` (log-transformed with `np.log` during training and converted back via `np.exp` for rupee evaluation)

## How to Retrain the Model

From the repository root:

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate

pip install -r ml/requirements.txt
python ml/train_model.py
```

Running `ml/train_model.py` overwrites both `ml/car_price_model.joblib` and `src/lib/model.json` with newly trained parameters and evaluation scores.

> **Important:** Do not edit `src/lib/model.json` manually; always regenerate it by running `ml/train_model.py`.
