import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).parent
DATA_PATH = BASE_DIR / "data" / "hr_attrition.csv"
X_PATH = BASE_DIR / "data" / "X_features.csv"
Y_PATH = BASE_DIR / "data" / "y_target.csv"

df = pd.read_csv(DATA_PATH)
print("\n========== HR DATASET REPORT ==========")

# 1. Dataset inspection
print("\nDataset Shape:", df.shape)
print("\nColumns:", df.columns.tolist())
print("\nDataset Information:")
df.info()

print("\nMissing Values:")
print(df.isnull().sum())

print("\nDuplicate Records:", df.duplicated().sum())

# 2. Attrition distribution
if "Attrition" not in df.columns:
    raise ValueError("Attrition column not found!")

print("\nAttrition Distribution:")
print(df["Attrition"].value_counts(dropna=False))
print("\nAttrition Percentage:")
print(df["Attrition"].value_counts(normalize=True, dropna=False) * 100)

# 3. Employee ID validation
if "EmployeeID" not in df.columns:
    raise ValueError("EmployeeID column not found!")

print("\nUnique Employee IDs:", df["EmployeeID"].nunique())
print("Total Employees:", len(df))

# 4. Categorical and numerical validation
categorical_cols = ["Gender", "Department", "JobRole", "OverTime", "Attrition"]
numeric_cols = ["Age", "MonthlyIncome", "YearsAtCompany","YearsSinceLastPromotion", "JobSatisfaction",
    "WorkLifeBalance", "DistanceFromHome","PerformanceRating"]

for col in categorical_cols:
    if col not in df.columns:
        raise ValueError(f"Missing column: {col}")
    print(f"\n{col}:", df[col].value_counts(dropna=False).to_dict())

print("\nNumerical Value Ranges:")
print(df[numeric_cols].agg(["min", "max"]).to_string())

# 5. Logical validation
print("\nLogical Checks:")
print("Promotion years greater than tenure:",
      (df["YearsSinceLastPromotion"] > df["YearsAtCompany"]).sum())

print("Zero tenure with nonzero promotion years:",
      ((df["YearsAtCompany"] == 0) &
       (df["YearsSinceLastPromotion"] != 0)).sum())

print("Non-positive income:",
      (df["MonthlyIncome"] <= 0).sum())

# 6. Prepare features and target
if df.duplicated().any():
    raise ValueError("Duplicate records found!")

if df.isnull().any().any():
    raise ValueError("Missing values found!")

if df["EmployeeID"].nunique() != len(df):
    raise ValueError("Duplicate or missing Employee IDs found!")

if (df["YearsSinceLastPromotion"] > df["YearsAtCompany"]).any():
    raise ValueError("Invalid promotion years found!")

if ((df["YearsAtCompany"] == 0) &
    (df["YearsSinceLastPromotion"] != 0)).any():
    raise ValueError("Invalid promotion history found!")

if (df["MonthlyIncome"] <= 0).any():
    raise ValueError("Invalid monthly income found!")

y = df["Attrition"].map({"No": 0, "Yes": 1})

if y.isnull().any():
    raise ValueError("Unexpected Attrition labels found!")

X = df.drop(columns=["EmployeeID", "Attrition"])

# Save prepared data
X.to_csv(X_PATH, index=False)
y.to_frame(name="Attrition").to_csv(Y_PATH, index=False)
print("\nOriginal Dataset:", df.shape)
print("Features:", X.shape)
print("Target:", y.shape)
print("\nPrepared Files Saved:")
print(X_PATH)
print(Y_PATH)
print("\n========== DATA PREPARATION COMPLETED ==========")