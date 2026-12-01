import pandas as pd
import joblib
from pathlib import Path

BASE_DIR = Path(__file__).parent
DATA_PATH = BASE_DIR / "data" / "hr_attrition.csv"
MODEL_PATH = BASE_DIR / "artifacts" / "validated_model.pkl"

# Load saved model package
bundle = joblib.load(MODEL_PATH)
model = bundle["model"]
threshold = bundle["threshold"]
model_name = bundle["model_name"]
feature_columns = bundle["feature_columns"]

print("\n========== SAVED MODEL TEST ==========")

print("Model:", model_name)
print("Threshold:", threshold)

# Load one employee record
df = pd.read_csv(DATA_PATH)
employee = df.drop(columns=["EmployeeID", "Attrition"]).iloc[[0]]

# Ensure correct feature order
employee = employee[feature_columns]

# Generate prediction probability
probability = model.predict_proba(employee)[0][1]

# Apply selected threshold
prediction = int(probability >= threshold)
print("\nEmployee input shape:", employee.shape)
print("Probability of attrition:", round(probability, 4))
print("Predicted attrition:", "Yes" if prediction == 1 else "No")
print("\n========== TEST COMPLETED ==========")
