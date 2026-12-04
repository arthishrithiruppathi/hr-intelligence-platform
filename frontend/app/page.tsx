
"use client";

import { useEffect, useState } from "react";
import Header from "../components/Header";
import StatCard from "../components/StatCard";
import { API_BASE_URL } from "../lib/api";
interface Employee {
  EmployeeID: string;
  predicted_attrition?: string;
}

interface EmployeeResponse {
  total_employees: number;
  employees: Employee[];
}

export default function DashboardPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const response = await fetch(
          "`${API_BASE_URL}/api/employees`,",
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch employee data.");
        }

        const data: EmployeeResponse = await response.json();
        setEmployees(data.employees || []);
      } catch (err) {
        setError("Unable to connect to the HR Intelligence API.");
      } finally {
        setLoading(false);
      }
    }

    fetchEmployees();
  }, []);

  const totalEmployees = employees.length;

  const predictedAtRisk = employees.filter(
    (employee) => employee.predicted_attrition === "Yes"
  ).length;

  const predictedRetained = totalEmployees - predictedAtRisk;

  const riskRate =
    totalEmployees > 0
      ? (predictedAtRisk / totalEmployees) * 100
      : 0;

  const retainedRate =
    totalEmployees > 0
      ? (predictedRetained / totalEmployees) * 100
      : 0;

  return (
    <main className="main-content">
      <Header
        title="Dashboard"
        description="Employee workforce overview"
      />

      <section className="project-description panel">
        <p className="section-label">MACHINE LEARNING PROJECT</p>

        <h2>
          Employee Attrition Prediction and HR Analytics System
        </h2>

        <p>
          Develop a machine learning application that predicts whether
          an employee is likely to leave an organization based on
          historical employee data, job satisfaction, salary,
          work experience, overtime, promotion history, and other
          HR-related factors.
        </p>

        <p>
          Companies can use this system to identify employees at
          higher risk of leaving and understand the factors
          contributing to employee attrition.
        </p>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Workforce Overview</h2>
          <p>
            Live summary of uploaded employee records and predicted
            attrition risk
          </p>
        </div>

        {loading ? (
          <div className="panel">
            Loading employee information...
          </div>
        ) : error ? (
          <div className="panel">
            {error}
          </div>
        ) : totalEmployees === 0 ? (
          <div className="panel">
            No employee records available. Please upload a CSV file
            through the Prediction page first.
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <StatCard
                title="Total Employees"
                value={totalEmployees.toLocaleString("en-IN")}
                description="Uploaded employee records"
              />

              <StatCard
                title="Predicted At Risk"
                value={predictedAtRisk.toLocaleString("en-IN")}
                description="Employees identified as at risk"
              />

              <StatCard
                title="Predicted Retained"
                value={predictedRetained.toLocaleString("en-IN")}
                description="Employees predicted to stay"
              />

              <StatCard
                title="Predicted Risk Rate"
                value={`${riskRate.toFixed(2)}%`}
                description="Percentage predicted at risk"
              />
            </div>

            <section className="dashboard-grid">
              <div className="panel">
                <h2>Employee Attrition Risk Summary</h2>
                <p>
                  Distribution of employees based on machine learning
                  predictions.
                </p>

                <div className="progress-item">
                  <div className="progress-label">
                    <span>Predicted At Risk</span>
                    <span>{riskRate.toFixed(2)}%</span>
                  </div>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${riskRate}%` }}
                    />
                  </div>
                </div>

                <div className="progress-item">
                  <div className="progress-label">
                    <span>Predicted Retained</span>
                    <span>{retainedRate.toFixed(2)}%</span>
                  </div>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${retainedRate}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="panel">
                <h2>System Overview</h2>

                <p>
                  The HR Intelligence Platform provides tools to
                  understand employee information and analyze
                  workforce attrition risk.
                </p>

                <ul>
                  <li>Employee data management</li>
                  <li>Employee attrition analysis</li>
                  <li>Machine learning-based prediction</li>
                  <li>Model performance evaluation</li>
                </ul>
              </div>
            </section>

            <section className="panel">
              <h2>Prediction Information</h2>
              <p>
                The trained machine learning model analyzed{" "}
                {totalEmployees.toLocaleString("en-IN")} employee
                records and identified{" "}
                {predictedAtRisk.toLocaleString("en-IN")} employees
                as potentially at risk of attrition.
              </p>
              <p>
                These figures represent model predictions, not
                confirmed employee departures.
              </p>
            </section>
          </>
        )}
      </section>
    </main>
  );
}