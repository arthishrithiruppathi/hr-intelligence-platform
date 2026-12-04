"use client";
import { useEffect, useMemo, useState } from "react";
import Header from "../../components/Header";
import { API_BASE_URL } from "../../lib/api";
interface Employee {
  EmployeeID: string;
  Department?: string;
  predicted_attrition?: string;
  attrition_probability?: number;
  [key: string]: string | number | undefined;}

interface EmployeeResponse {
  total_employees: number;
  employees: Employee[];}

export default function AttritionPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch(
          "`${API_BASE_URL}/api/employees`");

        if (!response.ok) {
          throw new Error("Unable to load employee analysis.");}

        const data: EmployeeResponse = await response.json();
        setEmployees(data.employees || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the backend." );
      } finally {
        setLoading(false);  }  }

    loadData(); }, []);

  const totalEmployees = employees.length;

  const atRiskEmployees = employees.filter(
    (employee) => employee.predicted_attrition === "Yes" ).length;

  const retainedEmployees = totalEmployees - atRiskEmployees;

  const riskPercentage =
    totalEmployees > 0
      ? (atRiskEmployees / totalEmployees) * 100
      : 0;

  const departmentAnalysis = useMemo(() => {
    const departments: Record<
      string,
      { total: number; atRisk: number }
    > = {};

    employees.forEach((employee) => {
      const department = employee.Department || "Unknown";

      if (!departments[department]) {
        departments[department] = { total: 0, atRisk: 0 };  }

      departments[department].total++;

      if (employee.predicted_attrition === "Yes") {
        departments[department].atRisk++;  } });

    return Object.entries(departments)
      .map(([name, values]) => ({
        name,
        total: values.total,
        atRisk: values.atRisk,
        percentage:
          values.total > 0
            ? (values.atRisk / values.total) * 100
            : 0,  }))
      .sort((a, b) => b.percentage - a.percentage);
  }, [employees]);

  return (
    <main className="main-content">
      <Header
        title="Attrition Analysis"
        description="Analyze employee attrition risk and workforce retention patterns" />

      {loading && (
        <section className="panel">
          Loading employee attrition analysis...
        </section> )}

      {error && (
        <section className="panel">
          <p className="text-red-600">{error}</p>
        </section>  )}

      {!loading && !error && totalEmployees === 0 && (
        <section className="panel">
          <h2>No Employee Data Available</h2>
          <p className="mt-2 text-gray-500">
            Upload employee data through the Prediction page
            to view attrition analysis.
          </p>
        </section>  )}

      {!loading && !error && totalEmployees > 0 && (
        <>
          <section className="stats-grid">
            <div className="stat-card">
              <h3>Total Employees</h3>
              <h2>{totalEmployees.toLocaleString()}</h2>
            </div>

            <div className="stat-card">
              <h3>Predicted At Risk</h3>
              <h2>{atRiskEmployees.toLocaleString()}</h2>
            </div>

            <div className="stat-card">
              <h3>Predicted Retained</h3>
              <h2>{retainedEmployees.toLocaleString()}</h2>
            </div>

            <div className="stat-card">
              <h3>Predicted Risk Rate</h3>
              <h2>{riskPercentage.toFixed(2)}%</h2>
            </div>
          </section>

          <section className="panel">
            <h2>Employee Attrition Risk Overview</h2>

            <p className="mt-2 mb-5">
              The machine learning model analyzed {totalEmployees}
              {" "}employee records and identified {atRiskEmployees}
              {" "}employees as potentially at risk of attrition.
            </p>

            <div className="progress-item">
              <div className="progress-label">
                <span>Predicted At Risk</span>
                <span>{riskPercentage.toFixed(2)}%</span>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${riskPercentage}%` }} />
              </div>
            </div>

            <div className="progress-item">
              <div className="progress-label">
                <span>Predicted Retained</span>
                <span>{(100 - riskPercentage).toFixed(2)}%</span>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${100 - riskPercentage}%` }}/>
              </div>
            </div>

            <p className="text-sm text-gray-500 mt-4">
              These figures represent model predictions, not
              confirmed employee departures.
            </p>
          </section>

          <section className="panel">
            <h2>Department-wise Attrition Risk</h2>

            <p className="text-sm text-gray-500 mt-2 mb-5">
              Compare the proportion of employees predicted
              to be at risk in each department.
            </p>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Total Employees</th>
                    <th>Predicted At Risk</th>
                    <th>Risk Percentage</th>
                  </tr>
                </thead>

                <tbody>
                  {departmentAnalysis.map((department) => (
                    <tr key={department.name}>
                      <td>{department.name}</td>
                      <td>{department.total}</td>
                      <td>{department.atRisk}</td>
                      <td>
                        {department.percentage.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <h2>Factors Considered by the Model</h2>

            <p className="text-sm text-gray-500 mt-2 mb-4">
              The trained model uses the following employee
              attributes to generate attrition predictions.
            </p>

            <ul className="list-disc pl-6 space-y-2">
              <li>Age</li>
              <li>Gender</li>
              <li>Department and Job Role</li>
              <li>Monthly Income</li>
              <li>Overtime</li>
              <li>Years at Company</li>
              <li>Years Since Last Promotion</li>
              <li>Job Satisfaction</li>
              <li>Work-Life Balance</li>
              <li>Distance From Home</li>
              <li>Performance Rating</li>
            </ul>
          </section>
        </>
      )}
    </main> );}