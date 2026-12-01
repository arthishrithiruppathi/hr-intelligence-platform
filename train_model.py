import pandas as pd
import joblib
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (accuracy_score,precision_score,recall_score,f1_score,roc_auc_score,classification_report,confusion_matrix)

BASE_DIR = Path(__file__).parent
DATA_PATH = BASE_DIR / "data" / "hr_attrition.csv"
ARTIFACT_DIR = BASE_DIR / "artifacts"

ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_PATH)

X = df.drop(columns=["EmployeeID", "Attrition"])
y = df["Attrition"].map({"No": 0, "Yes": 1})

if y.isnull().any():raise ValueError("Unexpected values in Attrition column.")

numeric_cols = X.select_dtypes(include=["number"]).columns.tolist()
categorical_cols = X.select_dtypes(exclude=["number"]).columns.tolist()

print("Numeric columns:", numeric_cols)
print("Categorical columns:", categorical_cols)

numeric_pipeline = Pipeline(steps=[("imputer", SimpleImputer(strategy="median")),("scaler", StandardScaler())])


categorical_pipeline = Pipeline(steps=[("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))])

#Combine preprocessing
preprocessor = ColumnTransformer(transformers=[("num", numeric_pipeline, numeric_cols),
    ("cat", categorical_pipeline, categorical_cols)])

#Split training and testing data
X_train, X_test, y_train, y_test = train_test_split(X,y,test_size=0.20,random_state=42,stratify=y)

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

# Define models
models = {"Logistic Regression": LogisticRegression(max_iter=1000,class_weight="balanced"),
    "Random Forest": RandomForestClassifier(n_estimators=200,class_weight="balanced",random_state=42)}

# Train and evaluate models
results = []
trained_models = {}

for name, model in models.items():
    pipeline = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("classifier", model)])

    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_test)
    probabilities = pipeline.predict_proba(X_test)[:, 1]
    accuracy = accuracy_score(y_test, predictions)
    precision = precision_score(y_test, predictions, zero_division=0)
    recall = recall_score(y_test, predictions, zero_division=0)
    f1 = f1_score(y_test, predictions, zero_division=0)
    roc_auc = roc_auc_score(y_test, probabilities)

    results.append({
        "Model": name,
        "Accuracy": accuracy,
        "Precision": precision,
        "Recall": recall,
        "F1 Score": f1,
        "ROC AUC": roc_auc})

    trained_models[name] = pipeline

    print(f"\n========== {name} ==========")
    print(classification_report(y_test,predictions,target_names=["No Attrition", "Attrition"]))

    print("Confusion Matrix:")
    print(confusion_matrix(y_test, predictions))

# Compare models
results_df = pd.DataFrame(results)
results_df = results_df.sort_values(by="F1 Score",ascending=False)

print("\n========== MODEL COMPARISON ==========")
print(results_df.to_string(index=False))

#Select and save the best model
best_model_name = results_df.iloc[0]["Model"]
best_model = trained_models[best_model_name]

joblib.dump(best_model,ARTIFACT_DIR / "best_model.pkl")

results_df.to_csv(ARTIFACT_DIR / "model_comparison.csv",index=False)

print("\nBest model:", best_model_name)
print("Saved model:", ARTIFACT_DIR / "best_model.pkl")
print("Saved comparison:", ARTIFACT_DIR / "model_comparison.csv")
print("\n========== TRAINING COMPLETED ==========")