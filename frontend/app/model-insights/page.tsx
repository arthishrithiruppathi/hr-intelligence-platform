
"use client";
import { API_BASE_URL } from "../../lib/api";
import { useEffect, useState } from "react";
import Header from "../../components/Header";

interface ModelInfo {
  model_name: string;
  threshold: number;
  features: string[];
}

const modelResults = [
  {
    name: "Logistic Regression",
    threshold: 0.5,
    precision: 25.93,
    recall: 65.63,
    f1: 37.17,
    f2: 50.24,
    rocAuc: 66.69,
    selected: true,
  },
  {
    name: "Random Forest",
    threshold: 0.25,
    precision: 20.16,
    recall: 64.38,
    f1: 30.70,
    f2: 44.74,
    rocAuc: 60.74,
    selected: false,
  },
];

export default function ModelInsightsPage() {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchModelInfo() {
      try {
        const response = await fetch(
          "`${API_BASE_URL}/api/model-info`",
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch model information.");
        }

        const data: ModelInfo = await response.json();
        setModelInfo(data);
      } catch {
        setError("Unable to connect to the HR Intelligence API.");
      } finally {
        setLoading(false);
      }
    }

    fetchModelInfo();
  }, []);

  return (
    <main className="main-content">
      <Header
        title="Model Insights"
        description="Understand the machine learning models used for attrition prediction"
      />

      <section className="panel">
        <h2>Machine Learning Models</h2>

        <div className="model-list">
          <div className="model-card">
            <h3>Logistic Regression</h3>
            <p>
              A classification algorithm that estimates the probability
              of an employee leaving the organization.
            </p>
            <strong>Selected Model</strong>
          </div>

          <div className="model-card">
            <h3>Random Forest</h3>
            <p>
              An ensemble learning algorithm that combines multiple
              decision trees to generate predictions.
            </p>
            <p>Used for model comparison.</p>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Selected Model Information</h2>

        {loading ? (
          <p>Loading model information...</p>
        ) : error ? (
          <p>{error}</p>
        ) : modelInfo ? (
          <div className="metrics-grid">
            <div>
              <h3>Selected Model</h3>
              <p>{modelInfo.model_name}</p>
            </div>

            <div>
              <h3>Decision Threshold</h3>
              <p>{modelInfo.threshold.toFixed(2)}</p>
            </div>

            <div>
              <h3>Input Features</h3>
              <p>{modelInfo.features.length}</p>
            </div>
          </div>
        ) : null}
      </section>

      <section className="panel">
        <h2>Features Used by the Model</h2>

        {loading ? (
          <p>Loading features...</p>
        ) : modelInfo ? (
          <ul>
            {modelInfo.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        ) : (
          <p>Model features are unavailable.</p>
        )}
      </section>

      <section className="panel">
        <h2>Model Evaluation Metrics</h2>

        <div className="metrics-grid">
          <div>
            <h3>Precision</h3>
            <p>
              Measures how many employees predicted as at risk
              actually belong to the attrition class.
            </p>
          </div>

          <div>
            <h3>Recall</h3>
            <p>
              Measures how many actual attrition cases the model
              successfully identifies.
            </p>
          </div>

          <div>
            <h3>F1 Score</h3>
            <p>Balances precision and recall.</p>
          </div>

          <div>
            <h3>F2 Score</h3>
            <p>
              Gives more importance to recall than precision.
            </p>
          </div>

          <div>
            <h3>ROC AUC</h3>
            <p>
              Measures how well the model distinguishes between
              attrition and non-attrition cases.
            </p>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Model Performance Comparison</h2>

        <p>
          Evaluation results from the model validation comparison.
          All scores are displayed as percentages.
        </p>

        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Threshold</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1 Score</th>
                <th>F2 Score</th>
                <th>ROC AUC</th>
              </tr>
            </thead>

            <tbody>
              {modelResults.map((result) => (
                <tr key={result.name}>
                  <td>
                    <strong>{result.name}</strong>
                    {result.selected && (
                      <span> (Selected)</span>
                    )}
                  </td>
                  <td>{result.threshold.toFixed(2)}</td>
                  <td>{result.precision.toFixed(2)}%</td>
                  <td>{result.recall.toFixed(2)}%</td>
                  <td>{result.f1.toFixed(2)}%</td>
                  <td>{result.f2.toFixed(2)}%</td>
                  <td>{result.rocAuc.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Model Selection</h2>

        <p>
          Logistic Regression was selected because it achieved
          better Precision, Recall, F1 Score, F2 Score and ROC AUC
          compared with Random Forest in the validation comparison.
        </p>

        <p>
          The selected model uses a decision threshold of 0.50
          to classify employees as potentially at risk or retained.
        </p>
      </section>
    </main>
  );
}
