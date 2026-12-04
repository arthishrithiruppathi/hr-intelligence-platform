from pathlib import Path
from io import BytesIO
import os
import json
import joblib
import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "ml" / "artifacts" / "validated_model.pkl"

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

bundle = joblib.load(MODEL_PATH)

model = bundle["model"]
threshold = float(bundle["threshold"])
model_name = bundle["model_name"]
feature_columns = bundle["feature_columns"]

# Holds the latest uploaded employee records while the API is running.
current_employees = []


app = FastAPI(
    title="HR Intelligence API",
    description="Employee Attrition Prediction and HR Analytics",
    version="1.0.0"
)

allowed_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "FRONTEND_URL",
        "http://localhost:3000"
    ).split(",")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "HR Intelligence API is running",
        "model": model_name,
        "status": "Ready"
    }


@app.get("/api/model-info")
def model_info():
    return {
        "model_name": model_name,
        "threshold": threshold,
        "features": feature_columns
    }


@app.get("/api/employees")
def get_employees():
    return {
        "total_employees": len(current_employees),
        "employees": current_employees
    }


@app.post("/api/predict-csv")
async def predict_csv(file: UploadFile = File(...)):

    global current_employees

    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV file is empty."
            )

        df = pd.read_csv(BytesIO(contents))
        df.columns = df.columns.str.strip()

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="CSV contains no employee records."
            )

        if "EmployeeID" not in df.columns:
            raise HTTPException(
                status_code=400,
                detail="EmployeeID column is missing."
            )

        if df["EmployeeID"].isna().any():
            raise HTTPException(
                status_code=400,
                detail="Some employees have missing EmployeeID values."
            )

        missing_columns = [
            column for column in feature_columns
            if column not in df.columns
        ]

        if missing_columns:
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "Required employee columns are missing.",
                    "missing_columns": missing_columns
                }
            )

        employee_ids = df["EmployeeID"].astype(str).tolist()
        X = df[feature_columns].copy()

        probabilities = model.predict_proba(X)[:, 1]
        predictions = (probabilities >= threshold).astype(int)

        # Convert the uploaded employee records into JSON-safe data.
        employee_records = json.loads(df.to_json(orient="records"))

        results = []

        for index, (employee_id, probability, prediction) in enumerate(
            zip(employee_ids, probabilities, predictions)
        ):
            result = employee_records[index]

            result["EmployeeID"] = employee_id
            result["attrition_probability"] = round(
                float(probability), 4
            )
            result["predicted_attrition"] = (
                "Yes" if prediction == 1 else "No"
            )

            results.append(result)

        # Store the latest successful upload for the other pages.
        current_employees = results

        attrition_count = int(sum(predictions))
        retained_count = len(predictions) - attrition_count

        return {
            "message": "Employee predictions generated successfully",
            "model_name": model_name,
            "threshold": threshold,
            "total_employees": len(results),
            "predicted_attrition": attrition_count,
            "predicted_retained": retained_count,
            "employees": results
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )