"use client";
import { API_BASE_URL } from "../../lib/api";
import { useEffect, useMemo, useState } from "react";
import Header from "../../components/Header";
type Employee = Record<string, string | number | null>;
export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEmployees() {
      try {
        const response = await fetch(
          "`${API_BASE_URL}/api/employees`"
        );

        if (!response.ok) {
          throw new Error("Unable to retrieve employee records.");
        }

        const data = await response.json();

        setEmployees(data.employees || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the backend."
        );
      } finally {
        setLoading(false);
      }
    }

    loadEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return employees;
    }

    return employees.filter((employee) =>
      String(employee.EmployeeID ?? "")
        .toLowerCase()
        .includes(searchValue)
    );
  }, [employees, search]);

  const columns =
    employees.length > 0
      ? Object.keys(employees[0])
      : [];

  return (
    <main className="main-content">
      <Header
        title="Employee Data"
        description="View and search employee information"
      />

      <section className="panel">
        <h2>Employee Records</h2>

        <p className="text-sm text-gray-500 mt-2 mb-5">
          Employee information and attrition predictions
          retrieved from the uploaded HR dataset.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 rounded-xl p-5">
            <p className="text-sm text-gray-600">
              Total Employees
            </p>

            <h3 className="text-2xl font-bold mt-2">
              {employees.length}
            </h3>
          </div>

          <div className="bg-green-50 rounded-xl p-5">
            <p className="text-sm text-gray-600">
              Records Available
            </p>

            <h3 className="text-2xl font-bold mt-2">
              {loading ? "Loading..." : employees.length}
            </h3>
          </div>
        </div>

        <input
          type="text"
          placeholder="Search by Employee ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
          disabled={employees.length === 0}
        />

        {loading && (
          <p className="mt-4 text-gray-500">
            Loading employee records...
          </p>
        )}

        {error && (
          <p className="mt-4 text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && employees.length === 0 && (
          <div className="mt-5 bg-gray-50 rounded-lg p-5">
            <p className="font-medium">
              No employee records available.
            </p>

            <p className="text-sm text-gray-500 mt-2">
              Please upload the HR employee CSV through
              the Prediction page first.
            </p>
          </div>
        )}

        {employees.length > 0 && (
          <>
            <p className="text-sm text-gray-500 mt-4 mb-3">
              Showing {filteredEmployees.length} of{" "}
              {employees.length} employee records
            </p>

            <div className="table-container overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map((employee, index) => (
                    <tr
                      key={String(employee.EmployeeID ?? index)}
                    >
                      {columns.map((column) => {
                        const value = employee[column];

                        if (column === "predicted_attrition") {
                          const atRisk = value === "Yes";

                          return (
                            <td key={column}>
                              <span
                                className={
                                  atRisk
                                    ? "px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700"
                                    : "px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700"
                                }
                              >
                                {atRisk ? "At Risk" : "Retained"}
                              </span>
                            </td>
                          );
                        }

                        if (column === "attrition_probability") {
                          return (
                            <td key={column}>
                              {value === null
                                ? "—"
                                : `${(
                                    Number(value) * 100
                                  ).toFixed(2)}%`}
                            </td>
                          );
                        }

                        return (
                          <td key={column}>
                            {value ?? "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredEmployees.length === 0 && (
              <p className="mt-4 text-gray-500">
                No matching employees found.
              </p>
            )}
          </>
        )}
      </section>
    </main>
  );
}