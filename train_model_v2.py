import pandas as pd
import numpy as np
import joblib
from pathlib import Path
from sklearn.base import clone
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (accuracy_score,precision_score,recall_score,f1_score,
    fbeta_score,roc_auc_score,confusion_matrix,classification_report)

BASE_DIR = Path(__file__).parent
DATA_PATH = BASE_DIR / "data" / "hr_attrition.csv"
ARTIFACT_DIR = BASE_DIR / "artifacts"
ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_PATH)
X = df.drop(columns=["EmployeeID", "Attrition"])
y = df["Attrition"].map({"No": 0, "Yes": 1})
if y.isnull().any():raise ValueError("Unexpected Attrition labels.")

numeric_cols = X.select_dtypes(include="number").columns.tolist()
categorical_cols = X.select_dtypes(exclude="number").columns.tolist()

#Preprocessing
numeric_pipeline = Pipeline([("imputer", SimpleImputer(strategy="median")),("scaler", StandardScaler())])
categorical_pipeline = Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),("encoder", OneHotEncoder(handle_unknown="ignore"))])
preprocessor = ColumnTransformer([("num", numeric_pipeline, numeric_cols),("cat", categorical_pipeline, categorical_cols)])

# Training, validation and final test split
X_train_val, X_test, y_train_val, y_test = train_test_split(X, y,test_size=0.20,random_state=42,stratify=y)
X_train, X_val, y_train, y_val = train_test_split(X_train_val, y_train_val,test_size=0.25,random_state=42,stratify=y_train_val)

print("Training records:", len(X_train))
print("Validation records:", len(X_val))
print("Final test records:", len(X_test))

# Define models
models = {"Logistic Regression": LogisticRegression(max_iter=1000,class_weight="balanced"),
    "Random Forest": RandomForestClassifier(n_estimators=200,class_weight="balanced",random_state=42)}

# Train and select models using validation data
validation_results = []
trained_models = {}
thresholds = np.arange(0.10, 0.91, 0.05)
for name, model in models.items():
    pipeline = Pipeline([("preprocessor", clone(preprocessor)),("classifier", model)])
    pipeline.fit(X_train, y_train)
    val_probabilities = pipeline.predict_proba(X_val)[:, 1]
    best_threshold = 0.5
    best_f1 = -1

    for threshold in thresholds:
        val_predictions = (val_probabilities >= threshold).astype(int)
        current_f1 = f1_score(y_val,val_predictions,zero_division=0)
        if current_f1 > best_f1:
            best_f1 = current_f1
            best_threshold = threshold

    val_predictions = (val_probabilities >= best_threshold).astype(int)
    validation_results.append({
        "Model": name,
        "Threshold": best_threshold,
        "Precision": precision_score(y_val, val_predictions, zero_division=0),
        "Recall": recall_score(y_val, val_predictions, zero_division=0),
        "F1 Score": f1_score(y_val, val_predictions, zero_division=0),
        "F2 Score": fbeta_score(y_val, val_predictions, beta=2, zero_division=0),
        "ROC AUC": roc_auc_score(y_val, val_probabilities)})
    trained_models[name] = pipeline

# Select model using validation F1
results_df = pd.DataFrame(validation_results)
results_df = results_df.sort_values(
    by="F1 Score",ascending=False)
print("\n========== VALIDATION COMPARISON ==========")
print(results_df.to_string(index=False))
best_model_name = results_df.iloc[0]["Model"]
best_threshold = float(results_df.iloc[0]["Threshold"])
best_model = trained_models[best_model_name]

#Final evaluation on untouched test data
test_probabilities = best_model.predict_proba(X_test)[:, 1]
test_predictions = (test_probabilities >= best_threshold).astype(int)

print("\n========== FINAL TEST RESULTS ==========")
print("Selected model:", best_model_name)
print("Selected threshold:", best_threshold)
print("\nClassification report:")
print(classification_report(y_test,test_predictions,target_names=["No Attrition", "Attrition"],zero_division=0))
print("Confusion matrix:")
print(confusion_matrix(y_test, test_predictions))
print("\nFinal test metrics:")
print("Accuracy:", accuracy_score(y_test, test_predictions))
print("Precision:", precision_score(y_test, test_predictions, zero_division=0))
print("Recall:", recall_score(y_test, test_predictions, zero_division=0))
print("F1 Score:", f1_score(y_test, test_predictions, zero_division=0))
print("F2 Score:", fbeta_score(y_test, test_predictions, beta=2, zero_division=0))
print("ROC AUC:", roc_auc_score(y_test, test_probabilities))

#Save model and evaluation information
joblib.dump(
    {"model": best_model,
    "threshold": best_threshold,
    "model_name": best_model_name,
    "feature_columns": X.columns.tolist()
    },ARTIFACT_DIR / "validated_model.pkl")

results_df.to_csv(ARTIFACT_DIR / "validation_comparison.csv",index=False)
print("\nSaved validated model and comparison results.")
print("\n========== EVALUATION COMPLETED ==========")