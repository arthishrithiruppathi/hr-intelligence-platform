"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import Header from "../../components/Header";
import { API_BASE_URL } from "../../lib/api";
interface PredictionRow {
  EmployeeID?: string | number;
  employee_id?: string | number;
  attrition_probability?: number;
  predicted_attrition?: string | number | boolean;}

interface PredictionResponse {
  total_employees?: number;
  predicted_attrition?: number;
  predicted_retained?: number;
  model_name?: string;
  threshold?: number;
  predictions?: PredictionRow[];
  results?: PredictionRow[];
  employees?: PredictionRow[];}

export default function PredictionPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setResult(null);
    setError(""); }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!file) {
      setError("Please select an HR employee CSV file.");
      return;  }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "`${API_BASE_URL}/api/predict-csv`",
        { method: "POST",
          body: formData,      }  );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to process the employee data."   ); }

      const rows = data.predictions ?? data.results ?? data.employees;

      if (!Array.isArray(rows)) {
        throw new Error(
          "Prediction response received, but the employee results were not found."   );  }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."    );
    } finally {
      setLoading(false); }  }

  const predictions =
    result?.predictions ?? result?.results ?? result?.employees ?? [];

  function getStatus(value: PredictionRow["predicted_attrition"]) {
    if (value === true || value === 1 || value === "Yes") {
      return "At Risk"; }

    return "Retained"; }

  function getProbability(value: number | undefined) {
    if (value === undefined || value === null) return "—";
    const percentage = value <= 1 ? value * 100 : value;
    return `${percentage.toFixed(2)}%`;  }

  return (
    <main className="main-content">
      <Header
        title="Attrition Prediction"
        description="Upload employee data to generate machine learning-based attrition predictions"    />

      <section className="panel">
        <h2>Upload Employee Data</h2>

        <p className="text-sm text-gray-500 mt-2 mb-5">
          Upload a CSV file containing EmployeeID and all 12 required
          employee features. The trained model will analyze the data
          and generate predictions.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
            <div className="text-4xl mb-3"></div>

            <h3 className="font-semibold text-lg">
              Select HR Employee CSV
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Choose the employee dataset you want to analyze.
            </p>

            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="mt-5 block w-full text-sm"          />

            {file && (
              <p className="text-sm text-green-700 mt-3">
                Selected file: {file.name}
              </p>
            )}
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold mb-2">
              Required Employee Features
            </h3>

            <p className="text-sm text-gray-600 leading-6">
              Age, Gender, Department, JobRole, MonthlyIncome,
              OverTime, YearsAtCompany, YearsSinceLastPromotion,
              JobSatisfaction, WorkLifeBalance, DistanceFromHome
              and PerformanceRating.
            </p>

            <p className="text-xs text-gray-500 mt-2">
              EmployeeID is also required. An Attrition column is
              not required for new employee data.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !file}
            className="primary-button disabled:opacity-50"     >
            {loading ? "Analyzing Employee Data..." : "Generate Predictions"}
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
            {error}
          </div>    )}
      </section>

      {result && (
        <>
          <section className="panel mt-6">
            <h2>Prediction Summary</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
              <div className="rounded-xl bg-blue-50 p-5">
                <p className="text-sm text-gray-600">Total Employees</p>
                <h3 className="text-2xl font-bold mt-2">
                  {result.total_employees ?? predictions.length}
                </h3>
              </div>

              <div className="rounded-xl bg-red-50 p-5">
                <p className="text-sm text-gray-600">Predicted At Risk</p>
                <h3 className="text-2xl font-bold text-red-700 mt-2">
                  {result.predicted_attrition ?? "—"}
                </h3>
              </div>

              <div className="rounded-xl bg-green-50 p-5">
                <p className="text-sm text-gray-600">Predicted Retained</p>
                <h3 className="text-2xl font-bold text-green-700 mt-2">
                  {result.predicted_retained ?? "—"}
                </h3>
              </div>

              <div className="rounded-xl bg-purple-50 p-5">
                <p className="text-sm text-gray-600">Selected Model</p>
                <h3 className="text-lg font-bold mt-2">
                  {result.model_name ?? "ML Model"}
                </h3>
              </div>
            </div>
          </section>

          <section className="panel mt-6">
            <h2>Employee Prediction Results</h2>

            <div className="overflow-x-auto mt-5">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3">Employee ID</th>
                    <th className="p-3">Attrition Probability</th>
                    <th className="p-3">Prediction</th>
                  </tr>
                </thead>

                <tbody>
                  {predictions.map((employee, index) => {
                    const status = getStatus(
                      employee.predicted_attrition   );

                    return (
                      <tr
                        key={String(employee.EmployeeID ?? employee.employee_id ?? index)}
                        className="border-b"              >
                        <td className="p-3">
                          {employee.EmployeeID ??
                            employee.employee_id ??
                            "—"}
                        </td>

                        <td className="p-3">
                          {getProbability(employee.attrition_probability)}
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              status === "At Risk"
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"                     }`}                      >
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
